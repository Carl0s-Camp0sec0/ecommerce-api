// src/routes/clientes.routes.js
const express = require('express');
const ClientesController = require('../controllers/clientes.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas protegidas - Solo admin y vendedor pueden gestionar clientes
router.get('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.obtenerTodos
);

router.get('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.obtenerPorId
);

router.post('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.actualizar
);

// Solo admin puede eliminar clientes
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  ClientesController.eliminar
);

// Gestión de direcciones
router.get('/:id/direcciones', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.obtenerDirecciones
);

router.post('/:id/direcciones', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.agregarDireccion
);

// Historial de pedidos
router.get('/:id/pedidos', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ClientesController.obtenerPedidos
);

module.exports = router;