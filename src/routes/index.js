// src/routes/index.js
const express = require('express');
const authRoutes = require('./auth.routes');
const productosRoutes = require('./productos.routes');
const categoriasRoutes = require('./categorias.routes');
const clientesRoutes = require('./clientes.routes');
const pedidosRoutes = require('./pedidos.routes');
const proveedoresRoutes = require('./proveedores.routes');
const usuariosRoutes = require('./usuarios.routes');

const router = express.Router();

// Rutas de autenticación
router.use('/auth', authRoutes);

// Rutas de productos y categorías
router.use('/productos', productosRoutes);
router.use('/categorias', categoriasRoutes);

// Rutas de gestión
router.use('/clientes', clientesRoutes);
router.use('/pedidos', pedidosRoutes);
router.use('/proveedores', proveedoresRoutes);
router.use('/usuarios', usuariosRoutes);

// Ruta de prueba
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      productos: '/api/v1/productos',
      categorias: '/api/v1/categorias',
      clientes: '/api/v1/clientes',
      pedidos: '/api/v1/pedidos',
      proveedores: '/api/v1/proveedores'
    },
    timestamp: new Date().toISOString()
  });
});

// Ruta de información de la API
router.get('/info', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'Ecommerce API',
      description: 'API de E-commerce para tienda de ropa',
      version: '1.0.0',
      author: 'Estudiante - Arquitectura de Sistemas I',
      university: 'Universidad Mesoamericana',
      endpoints: {
        authentication: {
          base: '/api/v1/auth',
          routes: ['POST /register', 'POST /login', 'GET /me', 'POST /refresh']
        },
        products: {
          base: '/api/v1/productos',
          routes: ['GET /', 'GET /:id', 'POST /', 'PUT /:id', 'DELETE /:id', 'GET /:id/reviews']
        },
        categories: {
          base: '/api/v1/categorias',
          routes: ['GET /', 'GET /:id', 'POST /', 'PUT /:id', 'DELETE /:id', 'GET /:id/productos']
        },
        clients: {
          base: '/api/v1/clientes',
          routes: ['GET /', 'GET /:id', 'POST /', 'PUT /:id', 'DELETE /:id', 'GET /:id/direcciones', 'POST /:id/direcciones', 'GET /:id/pedidos']
        },
        orders: {
          base: '/api/v1/pedidos',
          routes: ['GET /', 'GET /:id', 'POST /', 'PUT /:id', 'DELETE /:id', 'GET /estadisticas', 'PUT /:id/pago']
        },
        suppliers: {
          base: '/api/v1/proveedores',
          routes: ['GET /', 'GET /:id', 'POST /', 'PUT /:id', 'DELETE /:id', 'GET /:id/productos', 'GET /estadisticas']
        }
      }
    }
  });
});

module.exports = router;