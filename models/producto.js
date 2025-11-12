'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Producto extends Model {
    static associate(models) {
      // Un Producto pertenece a una Categoria
      Producto.belongsTo(models.Categoria, {
        foreignKey: 'categoriaId',
        as: 'categoria'
      });

      // Un Producto pertenece a un Proveedor
      Producto.belongsTo(models.Proveedor, {
        foreignKey: 'proveedorId',
        as: 'proveedor'
      });

      // Un Producto tiene un Inventario (One-to-One)
      Producto.hasOne(models.Inventario, {
        foreignKey: 'productoId',
        as: 'inventario'
      });

      // Un Producto puede estar en muchos ItemPedido
      Producto.hasMany(models.ItemPedido, {
        foreignKey: 'productoId',
        as: 'itemsPedido'
      });

      // Un Producto puede tener muchos Reviews
      Producto.hasMany(models.Review, {
        foreignKey: 'productoId',
        as: 'reviews'
      });
    }
  }
  Producto.init({
    nombre: DataTypes.STRING,
    descripcion: DataTypes.TEXT,
    precio: DataTypes.DECIMAL,
    sku: DataTypes.STRING,
    categoriaId: DataTypes.INTEGER,
    proveedorId: DataTypes.INTEGER,
    activo: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Producto',
  });
  return Producto;
};