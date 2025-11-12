// src/services/clientes.service.js
const { Cliente, Direccion, Pedido, Review } = require('../../models');
const { Op } = require('sequelize');

class ClientesService {
  
  // Obtener todos los clientes
  static async obtenerTodos(filtros) {
    const { 
      page = 1, 
      limit = 10, 
      search,
      activo = true 
    } = filtros;
    
    const offset = (page - 1) * limit;
    
    // Construir filtros
    const whereClause = { activo };
    
    if (search) {
      whereClause[Op.or] = [
        { nombre: { [Op.like]: `%${search}%` } },
        { apellido: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { telefono: { [Op.like]: `%${search}%` } }
      ];
    }

    const clientes = await Cliente.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Direccion,
          as: 'direcciones',
          where: { principal: true },
          required: false,
          attributes: ['id', 'tipo', 'ciudad']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      clientes: clientes.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: clientes.count,
        totalPages: Math.ceil(clientes.count / limit)
      },
      filtros: { search }
    };
  }

  // Obtener cliente por ID
  static async obtenerPorId(id) {
    const cliente = await Cliente.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Direccion,
          as: 'direcciones',
          order: [['principal', 'DESC'], ['createdAt', 'DESC']]
        },
        {
          model: Pedido,
          as: 'pedidos',
          attributes: ['id', 'total', 'estado', 'fechaPedido'],
          limit: 5,
          order: [['createdAt', 'DESC']]
        },
        {
          model: Review,
          as: 'reviews',
          attributes: ['id', 'calificacion', 'comentario', 'fechaReview'],
          limit: 5,
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    // Calcular estadísticas
    const totalPedidos = await Pedido.count({
      where: { clienteId: id }
    });

    const totalGastado = await Pedido.sum('total', {
      where: { clienteId: id, estado: 'completado' }
    });

    const clienteJson = cliente.toJSON();
    clienteJson.estadisticas = {
      totalPedidos,
      totalGastado: totalGastado || 0,
      totalDirecciones: cliente.direcciones?.length || 0,
      totalReviews: cliente.reviews?.length || 0
    };

    return clienteJson;
  }

  // Crear cliente
  static async crear(datos) {
    const { 
      nombre, 
      apellido, 
      email, 
      telefono,
      direccion 
    } = datos;

    // Verificar que no existe un cliente con el mismo email
    const clienteExistente = await Cliente.findOne({ where: { email } });
    if (clienteExistente) {
      throw new Error('Ya existe un cliente con ese email');
    }

    // Crear cliente
    const nuevoCliente = await Cliente.create({
      nombre,
      apellido,
      email,
      telefono,
      activo: true
    });

    // Crear dirección principal si se proporciona
    if (direccion) {
      await Direccion.create({
        clienteId: nuevoCliente.id,
        tipo: direccion.tipo || 'principal',
        direccion: direccion.direccion,
        ciudad: direccion.ciudad,
        codigoPostal: direccion.codigoPostal,
        principal: true
      });
    }

    // Obtener cliente completo
    const clienteCompleto = await Cliente.findByPk(nuevoCliente.id, {
      include: [
        { model: Direccion, as: 'direcciones' }
      ]
    });

    return clienteCompleto;
  }

  // Actualizar cliente
  static async actualizar(id, datos) {
    const { nombre, apellido, email, telefono } = datos;

    const cliente = await Cliente.findOne({
      where: { id, activo: true }
    });
    
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    // Verificar email único (excluyendo el cliente actual)
    if (email && email !== cliente.email) {
      const clienteConEmail = await Cliente.findOne({
        where: { 
          email,
          id: { [Op.ne]: id }
        }
      });
      
      if (clienteConEmail) {
        throw new Error('Ya existe un cliente con ese email');
      }
    }

    await cliente.update({
      nombre: nombre || cliente.nombre,
      apellido: apellido || cliente.apellido,
      email: email || cliente.email,
      telefono: telefono || cliente.telefono
    });

    return cliente;
  }

  // Eliminar cliente
  static async eliminar(id) {
    const cliente = await Cliente.findOne({
      where: { id, activo: true }
    });
    
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    // Verificar si tiene pedidos pendientes
    const pedidosPendientes = await Pedido.count({
      where: { 
        clienteId: id, 
        estado: { [Op.in]: ['pendiente', 'procesando', 'enviado'] }
      }
    });

    if (pedidosPendientes > 0) {
      throw new Error(`No se puede eliminar el cliente. Tiene ${pedidosPendientes} pedidos pendientes.`);
    }

    // Soft delete
    await cliente.update({ activo: false });
    
    return true;
  }

  // Obtener direcciones de cliente
  static async obtenerDirecciones(clienteId) {
    const cliente = await Cliente.findByPk(clienteId);
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    const direcciones = await Direccion.findAll({
      where: { clienteId },
      order: [['principal', 'DESC'], ['createdAt', 'DESC']]
    });

    return {
      cliente: `${cliente.nombre} ${cliente.apellido}`,
      direcciones
    };
  }

  // Agregar dirección a cliente
  static async agregarDireccion(clienteId, datos) {
    const { tipo, direccion, ciudad, codigoPostal, principal = false } = datos;

    const cliente = await Cliente.findByPk(clienteId);
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    // Si es dirección principal, desmarcar las demás
    if (principal) {
      await Direccion.update(
        { principal: false },
        { where: { clienteId } }
      );
    }

    const nuevaDireccion = await Direccion.create({
      clienteId,
      tipo,
      direccion,
      ciudad,
      codigoPostal,
      principal
    });

    return nuevaDireccion;
  }

  // Obtener pedidos de cliente
  static async obtenerPedidos(clienteId, filtros) {
    const { page = 1, limit = 10, estado } = filtros;
    const offset = (page - 1) * limit;

    const cliente = await Cliente.findByPk(clienteId);
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    const whereClause = { clienteId };
    if (estado) whereClause.estado = estado;

    const pedidos = await Pedido.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      cliente: `${cliente.nombre} ${cliente.apellido}`,
      pedidos: pedidos.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: pedidos.count,
        totalPages: Math.ceil(pedidos.count / limit)
      }
    };
  }
}

module.exports = ClientesService;