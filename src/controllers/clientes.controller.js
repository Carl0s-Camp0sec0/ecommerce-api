// src/controllers/clientes.controller.js
const ClientesService = require('../services/clientes.service');

class ClientesController {
  
  // GET /api/v1/clientes
  static async obtenerTodos(req, res) {
    try {
      const resultado = await ClientesService.obtenerTodos(req.query);

      res.json({
        success: true,
        data: resultado.clientes,
        pagination: resultado.pagination,
        filters: resultado.filtros
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener clientes',
        error: error.message
      });
    }
  }

  // GET /api/v1/clientes/:id
  static async obtenerPorId(req, res) {
    try {
      const cliente = await ClientesService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: cliente
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener cliente',
        error: error.message
      });
    }
  }

  // POST /api/v1/clientes (Admin/Vendedor)
  static async crear(req, res) {
    try {
      const cliente = await ClientesService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Cliente creado exitosamente',
        data: cliente
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/clientes/:id (Admin/Vendedor)
  static async actualizar(req, res) {
    try {
      const cliente = await ClientesService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Cliente actualizado exitosamente',
        data: cliente
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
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

  // DELETE /api/v1/clientes/:id (Solo Admin)
  static async eliminar(req, res) {
    try {
      await ClientesService.eliminar(req.params.id);

      res.json({
        success: true,
        message: 'Cliente eliminado exitosamente'
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('pedidos pendientes')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al eliminar cliente',
        error: error.message
      });
    }
  }

  // GET /api/v1/clientes/:id/direcciones
  static async obtenerDirecciones(req, res) {
    try {
      const resultado = await ClientesService.obtenerDirecciones(req.params.id);

      res.json({
        success: true,
        data: resultado
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener direcciones',
        error: error.message
      });
    }
  }

  // POST /api/v1/clientes/:id/direcciones
  static async agregarDireccion(req, res) {
    try {
      const direccion = await ClientesService.agregarDireccion(req.params.id, req.body);

      res.status(201).json({
        success: true,
        message: 'Dirección agregada exitosamente',
        data: direccion
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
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

  // GET /api/v1/clientes/:id/pedidos
  static async obtenerPedidos(req, res) {
    try {
      const resultado = await ClientesService.obtenerPedidos(req.params.id, req.query);

      res.json({
        success: true,
        data: resultado
      });

    } catch (error) {
      if (error.message === 'Cliente no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener pedidos del cliente',
        error: error.message
      });
    }
  }
}

module.exports = ClientesController;