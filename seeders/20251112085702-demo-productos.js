'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Productos', [
      {
        nombre: 'Camiseta Nike Dri-Fit',
        descripcion: 'Camiseta deportiva con tecnología Dri-Fit',
        precio: 125.00,
        sku: 'NIKE-DF-001',
        categoriaId: 1,
        proveedorId: 1,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Jeans Levis 501',
        descripcion: 'Jeans clásicos Levis corte recto',
        precio: 350.00,
        sku: 'LEVIS-501-BLU',
        categoriaId: 2,
        proveedorId: 3,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Tenis Adidas Ultraboost',
        descripcion: 'Tenis running con tecnología Boost',
        precio: 850.00,
        sku: 'ADS-UB-22',
        categoriaId: 3,
        proveedorId: 2,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Vestido Zara Floral',
        descripcion: 'Vestido casual con estampado floral',
        precio: 275.00,
        sku: 'ZARA-VF-023',
        categoriaId: 4,
        proveedorId: 3,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Gorra Nike Classic',
        descripcion: 'Gorra deportiva ajustable',
        precio: 85.00,
        sku: 'NIKE-CAP-001',
        categoriaId: 5,
        proveedorId: 1,
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Productos', null, {});
  }
};