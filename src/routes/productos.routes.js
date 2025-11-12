// src/routes/productos.routes.js
const express = require('express');
const ProductosController = require('../controllers/productos.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas públicas
router.get('/', ProductosController.obtenerTodos);
router.get('/:id', ProductosController.obtenerPorId);
router.get('/:id/reviews', ProductosController.obtenerReviews);

// Rutas protegidas - Solo admin y vendedor pueden crear/modificar
router.post('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProductosController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  ProductosController.actualizar
);

// Solo admin puede eliminar
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  ProductosController.eliminar
);

module.exports = router;