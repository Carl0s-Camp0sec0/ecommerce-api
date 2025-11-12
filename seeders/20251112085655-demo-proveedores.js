'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Proveedors', [
      {
        nombre: 'Nike Guatemala',
        email: 'ventas@nike.gt',
        telefono: '+502-2345-6789',
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Adidas Central America',
        email: 'pedidos@adidas.com.gt',
        telefono: '+502-2876-5432',
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Zara Guatemala',
        email: 'wholesale@zara.gt',
        telefono: '+502-2456-7890',
        activo: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Proveedors', null, {});
  }
};