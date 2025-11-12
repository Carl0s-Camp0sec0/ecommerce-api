// src/controllers/auth.controller.js
const AuthService = require('../services/auth.service');

class AuthController {
  
  // POST /api/v1/auth/register
  static async register(req, res) {
    try {
      const resultado = await AuthService.registrarUsuario(req.body);

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: resultado
      });

    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // POST /api/v1/auth/login
  static async login(req, res) {
    try {
      const resultado = await AuthService.loginUsuario(req.body);

      res.json({
        success: true,
        message: 'Login exitoso',
        data: resultado
      });

    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // POST /api/v1/auth/refresh
  static async refreshToken(req, res) {
    try {
      const resultado = await AuthService.refreshToken(req.body.token);

      res.json({
        success: true,
        data: resultado
      });

    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  // GET /api/v1/auth/me
  static async getProfile(req, res) {
    try {
      const usuario = await AuthService.obtenerPerfil(req.user.id);

      res.json({
        success: true,
        data: usuario
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = AuthController;