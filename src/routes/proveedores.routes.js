// src/routes/proveedores.routes.js
const express = require('express');
const ProveedoresController = require('../controllers/proveedores.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas protegidas - Solo admin y vendedor
router.get('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.obtenerTodos
);

router.get('/estadisticas', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.obtenerEstadisticas
);

router.get('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.obtenerPorId
);

router.post('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.actualizar
);

// Solo admin puede eliminar
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  ProveedoresController.eliminar
);

// Productos del proveedor
router.get('/:id/productos', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProveedoresController.obtenerProductos
);

module.exports = router;