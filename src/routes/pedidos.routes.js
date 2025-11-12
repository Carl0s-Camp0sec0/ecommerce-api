// src/routes/pedidos.routes.js
const express = require('express');
const PedidosController = require('../controllers/pedidos.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas protegidas - Solo admin y vendedor
router.get('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.obtenerTodos
);

router.get('/estadisticas', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.obtenerEstadisticas
);

router.get('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.obtenerPorId
);

router.post('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.actualizar
);

router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  PedidosController.cancelar
);

// Gestión de pagos
router.put('/:id/pago', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  PedidosController.actualizarPago
);

module.exports = router;