// src/controllers/pedidos.controller.js
const PedidosService = require('../services/pedidos.service');

class PedidosController {
  
  // GET /api/v1/pedidos
  static async obtenerTodos(req, res) {
    try {
      const resultado = await PedidosService.obtenerTodos(req.query);

      res.json({
        success: true,
        data: resultado.pedidos,
        pagination: resultado.pagination,
        filters: resultado.filtros
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener pedidos',
        error: error.message
      });
    }
  }

  // GET /api/v1/pedidos/:id
  static async obtenerPorId(req, res) {
    try {
      const pedido = await PedidosService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: pedido
      });

    } catch (error) {
      if (error.message === 'Pedido no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener pedido',
        error: error.message
      });
    }
  }

  // POST /api/v1/pedidos
  static async crear(req, res) {
    try {
      const pedido = await PedidosService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Pedido creado exitosamente',
        data: pedido
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/pedidos/:id
  static async actualizar(req, res) {
    try {
      const pedido = await PedidosService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Pedido actualizado exitosamente',
        data: pedido
      });

    } catch (error) {
      if (error.message === 'Pedido no encontrado') {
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

  // DELETE /api/v1/pedidos/:id (Cancelar)
  static async cancelar(req, res) {
    try {
      await PedidosService.cancelar(req.params.id);

      res.json({
        success: true,
        message: 'Pedido cancelado exitosamente'
      });

    } catch (error) {
      if (error.message === 'Pedido no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('No se puede cancelar')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al cancelar pedido',
        error: error.message
      });
    }
  }

  // GET /api/v1/pedidos/estadisticas
  static async obtenerEstadisticas(req, res) {
    try {
      const estadisticas = await PedidosService.obtenerEstadisticas();

      res.json({
        success: true,
        data: estadisticas
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas',
        error: error.message
      });
    }
  }

  // PUT /api/v1/pedidos/:id/pago
  static async actualizarPago(req, res) {
    try {
      const pago = await PedidosService.actualizarPago(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Pago actualizado exitosamente',
        data: pago
      });

    } catch (error) {
      if (error.message === 'Pago no encontrado') {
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
}

module.exports = PedidosController;