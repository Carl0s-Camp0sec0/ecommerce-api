// src/services/productos.service.js
const { Producto, Categoria, Proveedor, Inventario, Review, Cliente } = require('../../models');
const { Op } = require('sequelize');

class ProductosService {
  
  // Obtener todos los productos con filtros
  static async obtenerTodos(filtros) {
    const { 
      page = 1, 
      limit = 10, 
      categoria, 
      proveedor, 
      search,
      minPrecio,
      maxPrecio,
      activo = true 
    } = filtros;
    
    const offset = (page - 1) * limit;
    
    // Construir filtros
    const whereClause = { activo };
    
    if (categoria) whereClause.categoriaId = categoria;
    if (proveedor) whereClause.proveedorId = proveedor;
    if (minPrecio || maxPrecio) {
      whereClause.precio = {};
      if (minPrecio) whereClause.precio[Op.gte] = minPrecio;
      if (maxPrecio) whereClause.precio[Op.lte] = maxPrecio;
    }
    if (search) {
      whereClause[Op.or] = [
        { nombre: { [Op.like]: `%${search}%` } },
        { descripcion: { [Op.like]: `%${search}%` } },
        { sku: { [Op.like]: `%${search}%` } }
      ];
    }

    const productos = await Producto.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Categoria,
          as: 'categoria',
          attributes: ['id', 'nombre']
        },
        {
          model: Proveedor,
          as: 'proveedor',
          attributes: ['id', 'nombre']
        },
        {
          model: Inventario,
          as: 'inventario',
          attributes: ['cantidad', 'stockMinimo', 'stockMaximo']
        },
        {
          model: Review,
          as: 'reviews',
          attributes: ['calificacion'],
          required: false
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    // Calcular promedio de calificaciones
    const productosConCalificacion = productos.rows.map(producto => {
      const reviews = producto.reviews || [];
      const promedio = reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.calificacion, 0) / reviews.length
        : 0;
      
      const productoJson = producto.toJSON();
      productoJson.calificacionPromedio = Math.round(promedio * 10) / 10;
      productoJson.totalReviews = reviews.length;
      delete productoJson.reviews;
      
      return productoJson;
    });

    return {
      productos: productosConCalificacion,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: productos.count,
        totalPages: Math.ceil(productos.count / limit)
      },
      filtros: { categoria, proveedor, search, minPrecio, maxPrecio }
    };
  }

  // Obtener producto por ID
  static async obtenerPorId(id) {
    const producto = await Producto.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Categoria,
          as: 'categoria',
          attributes: ['id', 'nombre', 'descripcion']
        },
        {
          model: Proveedor,
          as: 'proveedor',
          attributes: ['id', 'nombre', 'email', 'telefono']
        },
        {
          model: Inventario,
          as: 'inventario'
        },
        {
          model: Review,
          as: 'reviews',
          include: [
            {
              model: Cliente,
              as: 'cliente',
              attributes: ['nombre', 'apellido']
            }
          ],
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!producto) {
      throw new Error('Producto no encontrado');
    }

    // Calcular estadísticas de reviews
    const reviews = producto.reviews || [];
    const calificacionPromedio = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.calificacion, 0) / reviews.length
      : 0;

    const productoJson = producto.toJSON();
    productoJson.estadisticasReviews = {
      total: reviews.length,
      calificacionPromedio: Math.round(calificacionPromedio * 10) / 10
    };

    return productoJson;
  }

  // Crear producto
  static async crear(datos) {
    const { 
      nombre, 
      descripcion, 
      precio, 
      sku, 
      categoriaId, 
      proveedorId,
      inventario 
    } = datos;

    // Verificar que no existe un producto con el mismo SKU
    const productoExistente = await Producto.findOne({ where: { sku } });
    if (productoExistente) {
      throw new Error('Ya existe un producto con ese SKU');
    }

    // Verificar que categoría y proveedor existen
    const categoria = await Categoria.findByPk(categoriaId);
    const proveedor = await Proveedor.findByPk(proveedorId);
    
    if (!categoria) {
      throw new Error('Categoría no válida');
    }
    
    if (!proveedor) {
      throw new Error('Proveedor no válido');
    }

    // Crear producto
    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio,
      sku,
      categoriaId,
      proveedorId,
      activo: true
    });

    // Crear inventario inicial
    if (inventario) {
      await Inventario.create({
        productoId: nuevoProducto.id,
        cantidad: inventario.cantidad || 0,
        stockMinimo: inventario.stockMinimo || 1,
        stockMaximo: inventario.stockMaximo || 100
      });
    }

    // Obtener producto completo
    const productoCompleto = await Producto.findByPk(nuevoProducto.id, {
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' },
        { model: Inventario, as: 'inventario' }
      ]
    });

    return productoCompleto;
  }

  // Actualizar producto
  static async actualizar(id, datos) {
    const { nombre, descripcion, precio, sku, categoriaId, proveedorId } = datos;

    const producto = await Producto.findOne({
      where: { id, activo: true }
    });
    
    if (!producto) {
      throw new Error('Producto no encontrado');
    }

    // Verificar SKU único (excluyendo el producto actual)
    if (sku && sku !== producto.sku) {
      const productoConSku = await Producto.findOne({
        where: { 
          sku,
          id: { [Op.ne]: id }
        }
      });
      
      if (productoConSku) {
        throw new Error('Ya existe un producto con ese SKU');
      }
    }

    await producto.update({
      nombre: nombre || producto.nombre,
      descripcion: descripcion || producto.descripcion,
      precio: precio || producto.precio,
      sku: sku || producto.sku,
      categoriaId: categoriaId || producto.categoriaId,
      proveedorId: proveedorId || producto.proveedorId
    });

    // Obtener producto actualizado
    const productoActualizado = await Producto.findByPk(id, {
      include: [
        { model: Categoria, as: 'categoria' },
        { model: Proveedor, as: 'proveedor' },
        { model: Inventario, as: 'inventario' }
      ]
    });

    return productoActualizado;
  }

  // Eliminar producto
  static async eliminar(id) {
    const producto = await Producto.findOne({
      where: { id, activo: true }
    });
    
    if (!producto) {
      throw new Error('Producto no encontrado');
    }

    // Soft delete - marcar como inactivo
    await producto.update({ activo: false });
    
    return true;
  }

  // Obtener reviews de un producto
  static async obtenerReviews(productoId, filtros) {
    const { page = 1, limit = 10 } = filtros;
    const offset = (page - 1) * limit;

    const reviews = await Review.findAndCountAll({
      where: { productoId },
      include: [
        {
          model: Cliente,
          as: 'cliente',
          attributes: ['nombre', 'apellido']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      reviews: reviews.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: reviews.count,
        totalPages: Math.ceil(reviews.count / limit)
      }
    };
  }
}

module.exports = ProductosService;