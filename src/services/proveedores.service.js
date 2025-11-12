// src/services/proveedores.service.js
const { Proveedor, Producto, Categoria } = require('../../models');
const { Op } = require('sequelize');

class ProveedoresService {
  
  // Obtener todos los proveedores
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
        { email: { [Op.like]: `%${search}%` } },
        { telefono: { [Op.like]: `%${search}%` } }
      ];
    }

    const proveedores = await Proveedor.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Producto,
          as: 'productos',
          attributes: ['id'],
          where: { activo: true },
          required: false
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['nombre', 'ASC']]
    });

    // Agregar conteo de productos
    const proveedoresConConteo = proveedores.rows.map(proveedor => {
      const proveedorJson = proveedor.toJSON();
      proveedorJson.totalProductos = proveedor.productos?.length || 0;
      delete proveedorJson.productos;
      return proveedorJson;
    });

    return {
      proveedores: proveedoresConConteo,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: proveedores.count,
        totalPages: Math.ceil(proveedores.count / limit)
      },
      filtros: { search }
    };
  }

  // Obtener proveedor por ID
  static async obtenerPorId(id) {
    const proveedor = await Proveedor.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Producto,
          as: 'productos',
          where: { activo: true },
          required: false,
          include: [
            {
              model: Categoria,
              as: 'categoria',
              attributes: ['id', 'nombre']
            }
          ]
        }
      ]
    });

    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    return proveedor;
  }

  // Crear proveedor
  static async crear(datos) {
    const { nombre, email, telefono } = datos;

    // Verificar que no existe un proveedor con el mismo email
    const proveedorExistente = await Proveedor.findOne({ where: { email } });
    if (proveedorExistente) {
      throw new Error('Ya existe un proveedor con ese email');
    }

    const nuevoProveedor = await Proveedor.create({
      nombre,
      email,
      telefono,
      activo: true
    });

    return nuevoProveedor;
  }

  // Actualizar proveedor
  static async actualizar(id, datos) {
    const { nombre, email, telefono } = datos;

    const proveedor = await Proveedor.findOne({
      where: { id, activo: true }
    });
    
    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    // Verificar email único (excluyendo el proveedor actual)
    if (email && email !== proveedor.email) {
      const proveedorConEmail = await Proveedor.findOne({
        where: { 
          email,
          id: { [Op.ne]: id }
        }
      });
      
      if (proveedorConEmail) {
        throw new Error('Ya existe un proveedor con ese email');
      }
    }

    await proveedor.update({
      nombre: nombre || proveedor.nombre,
      email: email || proveedor.email,
      telefono: telefono || proveedor.telefono
    });

    return proveedor;
  }

  // Eliminar proveedor
  static async eliminar(id) {
    const proveedor = await Proveedor.findOne({
      where: { id, activo: true }
    });
    
    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    // Verificar si tiene productos asociados
    const productosAsociados = await Producto.count({
      where: { proveedorId: id, activo: true }
    });

    if (productosAsociados > 0) {
      throw new Error(`No se puede eliminar el proveedor. Tiene ${productosAsociados} productos asociados.`);
    }

    // Soft delete
    await proveedor.update({ activo: false });
    
    return true;
  }

  // Obtener productos de proveedor
  static async obtenerProductos(id, filtros) {
    const { page = 1, limit = 10, categoria } = filtros;
    const offset = (page - 1) * limit;

    const proveedor = await Proveedor.findByPk(id);
    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    const whereClause = { proveedorId: id, activo: true };
    if (categoria) whereClause.categoriaId = categoria;

    const productos = await Producto.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Categoria,
          as: 'categoria',
          attributes: ['id', 'nombre']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['nombre', 'ASC']]
    });

    return {
      proveedor: proveedor.nombre,
      productos: productos.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: productos.count,
        totalPages: Math.ceil(productos.count / limit)
      }
    };
  }

  // Obtener estadísticas de proveedores
  static async obtenerEstadisticas() {
    const totalProveedores = await Proveedor.count({ where: { activo: true } });
    
    const proveedoresConProductos = await Proveedor.findAll({
      where: { activo: true },
      include: [
        {
          model: Producto,
          as: 'productos',
          where: { activo: true },
          required: false,
          attributes: ['id', 'precio']
        }
      ]
    });

    const estadisticas = proveedoresConProductos.map(proveedor => ({
      id: proveedor.id,
      nombre: proveedor.nombre,
      totalProductos: proveedor.productos?.length || 0,
      promedioPrecios: proveedor.productos?.length > 0 
        ? proveedor.productos.reduce((sum, p) => sum + parseFloat(p.precio), 0) / proveedor.productos.length
        : 0
    })).sort((a, b) => b.totalProductos - a.totalProductos);

    const topProveedores = estadisticas.slice(0, 5);

    return {
      totalProveedores,
      topProveedores,
      proveedoresSinProductos: estadisticas.filter(p => p.totalProductos === 0).length
    };
  }
}

module.exports = ProveedoresService;