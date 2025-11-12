// src/controllers/productos.controller.js
const ProductosService = require('../services/productos.service');

class ProductosController {
  
  // GET /api/v1/productos
  static async obtenerTodos(req, res) {
    try {
      const resultado = await ProductosService.obtenerTodos(req.query);

      res.json({
        success: true,
        data: resultado.productos,
        pagination: resultado.pagination,
        filters: resultado.filtros
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener productos',
        error: error.message
      });
    }
  }

  // GET /api/v1/productos/:id
  static async obtenerPorId(req, res) {
    try {
      const producto = await ProductosService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: producto
      });

    } catch (error) {
      if (error.message === 'Producto no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener producto',
        error: error.message
      });
    }
  }

  // POST /api/v1/productos (Solo Admin/Vendedor)
  static async crear(req, res) {
    try {
      const producto = await ProductosService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Producto creado exitosamente',
        data: producto
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/productos/:id (Solo Admin/Vendedor)
  static async actualizar(req, res) {
    try {
      const producto = await ProductosService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Producto actualizado exitosamente',
        data: producto
      });

    } catch (error) {
      if (error.message === 'Producto no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // DELETE /api/v1/productos/:id (Solo Admin)
  static async eliminar(req, res) {
    try {
      await ProductosService.eliminar(req.params.id);

      res.json({
        success: true,
        message: 'Producto eliminado exitosamente'
      });

    } catch (error) {
      if (error.message === 'Producto no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // GET /api/v1/productos/:id/reviews
  static async obtenerReviews(req, res) {
    try {
      const resultado = await ProductosService.obtenerReviews(req.params.id, req.query);

      res.json({
        success: true,
        data: resultado.reviews,
        pagination: resultado.pagination
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener reviews',
        error: error.message
      });
    }
  }
}

module.exports = ProductosController;