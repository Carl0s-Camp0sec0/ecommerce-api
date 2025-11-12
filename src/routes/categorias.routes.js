// src/routes/categorias.routes.js
const express = require('express');
const CategoriasController = require('../controllers/categorias.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

// Rutas públicas
router.get('/', CategoriasController.obtenerTodas);
router.get('/:id', CategoriasController.obtenerPorId);
router.get('/:id/productos', CategoriasController.obtenerProductos);

// Rutas protegidas - Admin/Vendedor
router.post('/', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  CategoriasController.crear
);

router.put('/:id', 
  authenticateToken, 
  authorizeRoles('admin', 'vendedor'), 
  CategoriasController.actualizar
);

// Solo admin puede eliminar
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles('admin'), 
  CategoriasController.eliminar
);

module.exports = router;