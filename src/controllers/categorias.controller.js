// src/controllers/categorias.controller.js
const CategoriasService = require('../services/categorias.service');

class CategoriasController {
  
  // GET /api/v1/categorias
  static async obtenerTodas(req, res) {
    try {
      const categorias = await CategoriasService.obtenerTodas(req.query);

      res.json({
        success: true,
        data: categorias
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener categorías',
        error: error.message
      });
    }
  }

  // GET /api/v1/categorias/:id
  static async obtenerPorId(req, res) {
    try {
      const categoria = await CategoriasService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: categoria
      });

    } catch (error) {
      if (error.message === 'Categoría no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener categoría',
        error: error.message
      });
    }
  }

  // POST /api/v1/categorias (Admin/Vendedor)
  static async crear(req, res) {
    try {
      const categoria = await CategoriasService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Categoría creada exitosamente',
        data: categoria
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/categorias/:id (Admin/Vendedor)
  static async actualizar(req, res) {
    try {
      const categoria = await CategoriasService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Categoría actualizada exitosamente',
        data: categoria
      });

    } catch (error) {
      if (error.message === 'Categoría no encontrada') {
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

  // DELETE /api/v1/categorias/:id (Solo Admin)
  static async eliminar(req, res) {
    try {
      await CategoriasService.eliminar(req.params.id);

      res.json({
        success: true,
        message: 'Categoría eliminada exitosamente'
      });

    } catch (error) {
      if (error.message === 'Categoría no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('productos asociados')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al eliminar categoría',
        error: error.message
      });
    }
  }

  // GET /api/v1/categorias/:id/productos
  static async obtenerProductos(req, res) {
    try {
      const resultado = await CategoriasService.obtenerProductos(req.params.id, req.query);

      res.json({
        success: true,
        data: resultado
      });

    } catch (error) {
      if (error.message === 'Categoría no encontrada') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener productos de la categoría',
        error: error.message
      });
    }
  }
}

module.exports = CategoriasController;