// src/services/pedidos.service.js
const { Pedido, ItemPedido, Cliente, Producto, Pago, Envio, Direccion, Inventario } = require('../../models');
const { Op } = require('sequelize');

class PedidosService {
  
  // Obtener todos los pedidos
  static async obtenerTodos(filtros) {
    const { 
      page = 1, 
      limit = 10, 
      estado,
      clienteId,
      fechaDesde,
      fechaHasta 
    } = filtros;
    
    const offset = (page - 1) * limit;
    
    // Construir filtros
    const whereClause = {};
    
    if (estado) whereClause.estado = estado;
    if (clienteId) whereClause.clienteId = clienteId;
    
    if (fechaDesde || fechaHasta) {
      whereClause.fechaPedido = {};
      if (fechaDesde) whereClause.fechaPedido[Op.gte] = new Date(fechaDesde);
      if (fechaHasta) whereClause.fechaPedido[Op.lte] = new Date(fechaHasta);
    }

    const pedidos = await Pedido.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Cliente,
          as: 'cliente',
          attributes: ['id', 'nombre', 'apellido', 'email']
        },
        {
          model: Pago,
          as: 'pago',
          attributes: ['metodoPago', 'estado', 'fechaPago']
        },
        {
          model: Envio,
          as: 'envio',
          attributes: ['empresa', 'numeroGuia', 'estado']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      pedidos: pedidos.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: pedidos.count,
        totalPages: Math.ceil(pedidos.count / limit)
      },
      filtros: { estado, clienteId, fechaDesde, fechaHasta }
    };
  }

  // Obtener pedido por ID
  static async obtenerPorId(id) {
    const pedido = await Pedido.findByPk(id, {
      include: [
        {
          model: Cliente,
          as: 'cliente',
          include: [
            {
              model: Direccion,
              as: 'direcciones',
              where: { principal: true },
              required: false
            }
          ]
        },
        {
          model: ItemPedido,
          as: 'items',
          include: [
            {
              model: Producto,
              as: 'producto',
              attributes: ['id', 'nombre', 'sku', 'precio']
            }
          ]
        },
        {
          model: Pago,
          as: 'pago'
        },
        {
          model: Envio,
          as: 'envio',
          include: [
            {
              model: Direccion,
              as: 'direccion'
            }
          ]
        }
      ]
    });

    if (!pedido) {
      throw new Error('Pedido no encontrado');
    }

    return pedido;
  }

  // Crear pedido
  static async crear(datos) {
    const { 
      clienteId, 
      items, 
      direccionEnvioId,
      metodoPago = 'efectivo'
    } = datos;

    // Verificar que el cliente existe
    const cliente = await Cliente.findByPk(clienteId);
    if (!cliente) {
      throw new Error('Cliente no válido');
    }

    // Verificar productos y calcular total
    let total = 0;
    const itemsValidados = [];

    for (const item of items) {
      const producto = await Producto.findOne({
        where: { id: item.productoId, activo: true },
        include: [
          {
            model: Inventario,
            as: 'inventario'
          }
        ]
      });

      if (!producto) {
        throw new Error(`Producto con ID ${item.productoId} no encontrado`);
      }

      // Verificar stock
      const stockDisponible = producto.inventario?.cantidad || 0;
      if (stockDisponible < item.cantidad) {
        throw new Error(`Stock insuficiente para ${producto.nombre}. Disponible: ${stockDisponible}`);
      }

      const precio = item.precio || producto.precio;
      const subtotal = precio * item.cantidad;
      total += subtotal;

      itemsValidados.push({
        productoId: item.productoId,
        cantidad: item.cantidad,
        precio,
        subtotal
      });
    }

    // Crear pedido
    const nuevoPedido = await Pedido.create({
      clienteId,
      total,
      estado: 'pendiente',
      fechaPedido: new Date()
    });

    // Crear items del pedido
    const itemsPedido = itemsValidados.map(item => ({
      ...item,
      pedidoId: nuevoPedido.id
    }));

    await ItemPedido.bulkCreate(itemsPedido);

    // Actualizar inventario
    for (const item of itemsValidados) {
      await Inventario.decrement(
        { cantidad: item.cantidad },
        { where: { productoId: item.productoId } }
      );
    }

    // Crear pago
    await Pago.create({
      pedidoId: nuevoPedido.id,
      metodoPago,
      monto: total,
      estado: 'pendiente',
      fechaPago: new Date()
    });

    // Crear envío si se especifica dirección
    if (direccionEnvioId) {
      await Envio.create({
        pedidoId: nuevoPedido.id,
        direccionId: direccionEnvioId,
        empresa: 'Por definir',
        estado: 'pendiente'
      });
    }

    // Obtener pedido completo
    const pedidoCompleto = await this.obtenerPorId(nuevoPedido.id);
    return pedidoCompleto;
  }

  // Actualizar pedido
  static async actualizar(id, datos) {
    const { estado } = datos;

    const pedido = await Pedido.findByPk(id);
    
    if (!pedido) {
      throw new Error('Pedido no encontrado');
    }

    // Validar transiciones de estado
    const estadosValidos = ['pendiente', 'confirmado', 'procesando', 'enviado', 'entregado', 'cancelado'];
    
    if (estado && !estadosValidos.includes(estado)) {
      throw new Error(`Estado no válido. Estados válidos: ${estadosValidos.join(', ')}`);
    }

    await pedido.update({ estado });
    return pedido;
  }

  // Cancelar pedido
  static async cancelar(id) {
    const pedido = await Pedido.findByPk(id, {
      include: [
        {
          model: ItemPedido,
          as: 'items'
        }
      ]
    });
    
    if (!pedido) {
      throw new Error('Pedido no encontrado');
    }

    if (['enviado', 'entregado', 'cancelado'].includes(pedido.estado)) {
      throw new Error(`No se puede cancelar un pedido en estado: ${pedido.estado}`);
    }

    // Restaurar inventario
    for (const item of pedido.items) {
      await Inventario.increment(
        { cantidad: item.cantidad },
        { where: { productoId: item.productoId } }
      );
    }

    // Actualizar estado
    await pedido.update({ estado: 'cancelado' });

    // Actualizar pago
    await Pago.update(
      { estado: 'cancelado' },
      { where: { pedidoId: id } }
    );

    return true;
  }

  // Obtener estadísticas
  static async obtenerEstadisticas() {
    const totalPedidos = await Pedido.count();
    
    const pedidosPorEstado = await Pedido.findAll({
      attributes: [
        'estado',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'cantidad']
      ],
      group: ['estado']
    });

    const ventasTotales = await Pedido.sum('total', {
      where: { estado: { [Op.in]: ['entregado', 'confirmado'] } }
    });

    const ventasHoy = await Pedido.sum('total', {
      where: {
        fechaPedido: {
          [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    });

    const clientesUnicos = await Pedido.count({
      distinct: true,
      col: 'clienteId'
    });

    return {
      totalPedidos,
      pedidosPorEstado,
      ventasTotales: ventasTotales || 0,
      ventasHoy: ventasHoy || 0,
      clientesUnicos
    };
  }

  // Actualizar pago
  static async actualizarPago(pedidoId, datos) {
    const { estado, metodoPago } = datos;

    const pago = await Pago.findOne({ where: { pedidoId } });
    
    if (!pago) {
      throw new Error('Pago no encontrado');
    }

    await pago.update({
      estado: estado || pago.estado,
      metodoPago: metodoPago || pago.metodoPago
    });

    // Si el pago fue confirmado, actualizar estado del pedido
    if (estado === 'pagado') {
      await Pedido.update(
        { estado: 'confirmado' },
        { where: { id: pedidoId } }
      );
    }

    return pago;
  }
}

module.exports = PedidosService;