'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Inventario extends Model {
    static associate(models) {
      // Un Inventario pertenece a un Producto (One-to-One)
      Inventario.belongsTo(models.Producto, {
        foreignKey: 'productoId',
        as: 'producto'
      });
    }
  }
  Inventario.init({
    productoId: DataTypes.INTEGER,
    cantidad: DataTypes.INTEGER,
    stockMinimo: DataTypes.INTEGER,
    stockMaximo: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Inventario',
  });
  return Inventario;
};