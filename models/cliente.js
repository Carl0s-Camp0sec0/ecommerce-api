'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Cliente extends Model {
    static associate(models) {
      // Un Cliente puede tener muchas Direcciones
      Cliente.hasMany(models.Direccion, {
        foreignKey: 'clienteId',
        as: 'direcciones'
      });

      // Un Cliente puede tener muchos Pedidos
      Cliente.hasMany(models.Pedido, {
        foreignKey: 'clienteId',
        as: 'pedidos'
      });

      // Un Cliente puede tener muchos Reviews
      Cliente.hasMany(models.Review, {
        foreignKey: 'clienteId',
        as: 'reviews'
      });
    }
  }
  Cliente.init({
    nombre: DataTypes.STRING,
    apellido: DataTypes.STRING,
    email: DataTypes.STRING,
    telefono: DataTypes.STRING,
    activo: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Cliente',
  });
  return Cliente;
};