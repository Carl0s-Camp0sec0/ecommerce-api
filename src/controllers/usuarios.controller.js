// src/controllers/usuarios.controller.js
const UsuariosService = require('../services/usuarios.service');

class UsuariosController {
  
  // GET /api/v1/usuarios
  static async obtenerTodos(req, res) {
    try {
      const resultado = await UsuariosService.obtenerTodos(req.query);

      res.json({
        success: true,
        data: resultado.usuarios,
        pagination: resultado.pagination,
        filters: resultado.filtros
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener usuarios',
        error: error.message
      });
    }
  }

  // GET /api/v1/usuarios/:id
  static async obtenerPorId(req, res) {
    try {
      const usuario = await UsuariosService.obtenerPorId(req.params.id);

      res.json({
        success: true,
        data: usuario
      });

    } catch (error) {
      if (error.message === 'Usuario no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al obtener usuario',
        error: error.message
      });
    }
  }

  // POST /api/v1/usuarios (Solo Admin)
  static async crear(req, res) {
    try {
      const usuario = await UsuariosService.crear(req.body);

      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: usuario
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // PUT /api/v1/usuarios/:id (Solo Admin)
  static async actualizar(req, res) {
    try {
      const usuario = await UsuariosService.actualizar(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: usuario
      });

    } catch (error) {
      if (error.message === 'Usuario no encontrado') {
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

  // DELETE /api/v1/usuarios/:id (Solo Admin)
  static async eliminar(req, res) {
    try {
      await UsuariosService.eliminar(req.params.id, req.user);

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente'
      });

    } catch (error) {
      if (error.message === 'Usuario no encontrado') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message === 'No puedes eliminar tu propio usuario') {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error al eliminar usuario',
        error: error.message
      });
    }
  }

  // PUT /api/v1/usuarios/:id/roles (Solo Admin)
  static async actualizarRoles(req, res) {
    try {
      const usuario = await UsuariosService.actualizarRoles(req.params.id, req.body.roles);

      res.json({
        success: true,
        message: 'Roles actualizados exitosamente',
        data: usuario
      });

    } catch (error) {
      if (error.message === 'Usuario no encontrado') {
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

  // GET /api/v1/usuarios/roles
  static async obtenerRoles(req, res) {
    try {
      const roles = await UsuariosService.obtenerRoles();

      res.json({
        success: true,
        data: roles
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener roles',
        error: error.message
      });
    }
  }

  // PUT /api/v1/usuarios/:id/password (Solo Admin)
  static async cambiarPassword(req, res) {
    try {
      await UsuariosService.cambiarPassword(req.params.id, req.body);

      res.json({
        success: true,
        message: 'Contraseña actualizada exitosamente'
      });

    } catch (error) {
      if (error.message === 'Usuario no encontrado') {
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

  // GET /api/v1/usuarios/estadisticas
  static async obtenerEstadisticas(req, res) {
    try {
      const estadisticas = await UsuariosService.obtenerEstadisticas();

      res.json({
        success: true,
        data: estadisticas
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener estadísticas de usuarios',
        error: error.message
      });
    }
  }
}

module.exports = UsuariosController;