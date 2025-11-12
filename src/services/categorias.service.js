// src/services/categorias.service.js
const { Categoria, Producto } = require('../../models');
const { Op } = require('sequelize');

class CategoriasService {
  
  // Obtener todas las categorías
  static async obtenerTodas(filtros) {
    const { activo = true, includeProducts = false } = filtros;
    
    const includeOptions = [];
    
    if (includeProducts === 'true') {
      includeOptions.push({
        model: Producto,
        as: 'productos',
        attributes: ['id', 'nombre', 'precio', 'sku'],
        where: { activo: true },
        required: false
      });
    }

    const categorias = await Categoria.findAll({
      where: { activo },
      include: includeOptions,
      order: [['nombre', 'ASC']]
    });

    return categorias;
  }

  // Obtener categoría por ID
  static async obtenerPorId(id) {
    const categoria = await Categoria.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Producto,
          as: 'productos',
          where: { activo: true },
          required: false,
          attributes: ['id', 'nombre', 'precio', 'sku', 'descripcion']
        }
      ]
    });

    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    return categoria;
  }

  // Crear categoría
  static async crear(datos) {
    const { nombre, descripcion } = datos;

    // Verificar que no existe una categoría con el mismo nombre
    const categoriaExistente = await Categoria.findOne({ 
      where: { nombre } 
    });
    
    if (categoriaExistente) {
      throw new Error('Ya existe una categoría con ese nombre');
    }

    const nuevaCategoria = await Categoria.create({
      nombre,
      descripcion,
      activo: true
    });

    return nuevaCategoria;
  }

  // Actualizar categoría
  static async actualizar(id, datos) {
    const { nombre, descripcion } = datos;

    const categoria = await Categoria.findOne({
      where: { id, activo: true }
    });
    
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    await categoria.update({
      nombre: nombre || categoria.nombre,
      descripcion: descripcion || categoria.descripcion
    });

    return categoria;
  }

  // Eliminar categoría
  static async eliminar(id) {
    const categoria = await Categoria.findOne({
      where: { id, activo: true }
    });
    
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    // Verificar si tiene productos asociados
    const productosAsociados = await Producto.count({
      where: { categoriaId: id, activo: true }
    });

    if (productosAsociados > 0) {
      throw new Error(`No se puede eliminar la categoría. Tiene ${productosAsociados} productos asociados.`);
    }

    // Soft delete
    await categoria.update({ activo: false });
    
    return true;
  }

  // Obtener productos de una categoría
  static async obtenerProductos(id, filtros) {
    const { page = 1, limit = 10 } = filtros;
    const offset = (page - 1) * limit;

    const categoria = await Categoria.findByPk(id);
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    const productos = await Producto.findAndCountAll({
      where: { categoriaId: id, activo: true },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      categoria: categoria.nombre,
      productos: productos.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: productos.count,
        totalPages: Math.ceil(productos.count / limit)
      }
    };
  }
}

module.exports = CategoriasService;