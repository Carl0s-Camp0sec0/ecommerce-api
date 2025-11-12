// src/routes/usuarios.routes.js
const express = require('express');
const UsuariosController = require('../controllers/usuarios.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Todas las rutas de usuarios requieren autenticación y rol de admin
// Solo los administradores pueden gestionar usuarios

// Obtener todos los roles disponibles (puede ser útil para formularios)
router.get('/roles', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.obtenerRoles
);

// Estadísticas de usuarios
router.get('/estadisticas', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.obtenerEstadisticas
);

// CRUD básico de usuarios
router.get('/', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.obtenerTodos
);

router.get('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.obtenerPorId
);

router.post('/', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.actualizar
);

router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.eliminar
);

// Gestión específica de roles
router.put('/:id/roles', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.actualizarRoles
);

// Cambio de contraseña por admin
router.put('/:id/password', 
  authenticateToken, 
  authorizeRoles('admin'), 
  UsuariosController.cambiarPassword
);

module.exports = router;