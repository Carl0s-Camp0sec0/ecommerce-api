// src/routes/auth.routes.js
const express = require('express');
const AuthController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas públicas
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refreshToken);

// Rutas protegidas
router.get('/me', authenticateToken, AuthController.getProfile);

module.exports = router;