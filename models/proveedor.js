'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Proveedor extends Model {
    static associate(models) {
      // Un Proveedor puede tener muchos Productos
      Proveedor.hasMany(models.Producto, {
        foreignKey: 'proveedorId',
        as: 'productos'
      });
    }
  }
  Proveedor.init({
    nombre: DataTypes.STRING,
    email: DataTypes.STRING,
    telefono: DataTypes.STRING,
    activo: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Proveedor',
  });
  return Proveedor;
};