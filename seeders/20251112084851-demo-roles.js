'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Roles', [
      {
        nombre: 'admin',
        descripcion: 'Administrador del sistema',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'vendedor',
        descripcion: 'Personal de ventas',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'cliente',
        descripcion: 'Cliente de la tienda',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Roles', null, {});
  }
};