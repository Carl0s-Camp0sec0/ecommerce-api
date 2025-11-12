// src/controllers/proveedores.controller.js
const ProveedoresService = require('../services/proveedores.service');

class ProveedoresController {
  
  // GET /api/v1/proveedores
  static async obtenerTodos(req, res) {
    try {
      const resultado = await ProveedoresService.obtenerTodos(req.query);

      res.json({
        success: true,
        data: resultado.proveedores,
        pagination: resultado.pagination,
        filters: resultado.filtros
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener proveedores',
        error: error.message
      });
    }
  }

  // GET /api/v1/proveedores/:id
  static async obtenerPorId(req, res) {
    try {
      const proveedor = await ProveedoresService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: proveedor
      });

    } catch (error) {
      if (error.message === 'Proveedor no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener proveedor',
        error: error.message
      });
    }
  }

  // POST /api/v1/proveedores (Admin/Vendedor)
  static async crear(req, res) {
    try {
      const proveedor = await ProveedoresService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Proveedor creado exitosamente',
        data: proveedor
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/proveedores/:id (Admin/Vendedor)
  static async actualizar(req, res) {
    try {
      const proveedor = await ProveedoresService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Proveedor actualizado exitosamente',
        data: proveedor
      });

    } catch (error) {
      if (error.message === 'Proveedor no encontrado') {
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

  // DELETE /api/v1/proveedores/:id (Solo Admin)
  static async eliminar(req, res) {
    try {
      await ProveedoresService.eliminar(req.params.id);

      res.json({
        success: true,
        message: 'Proveedor eliminado exitosamente'
      });

    } catch (error) {
      if (error.message === 'Proveedor no encontrado') {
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
        message: 'Error al eliminar proveedor',
        error: error.message
      });
    }
  }

  // GET /api/v1/proveedores/:id/productos
  static async obtenerProductos(req, res) {
    try {
      const resultado = await ProveedoresService.obtenerProductos(req.params.id, req.query);

      res.json({
        success: true,
        data: resultado
      });

    } catch (error) {
      if (error.message === 'Proveedor no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener productos del proveedor',
        error: error.message
      });
    }
  }

  // GET /api/v1/proveedores/estadisticas
  static async obtenerEstadisticas(req, res) {
    try {
      const estadisticas = await ProveedoresService.obtenerEstadisticas();

      res.json({
        success: true,
        data: estadisticas
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas de proveedores',
        error: error.message
      });
    }
  }
}

module.exports = ProveedoresController;