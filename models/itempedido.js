'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ItemPedido extends Model {
    static associate(models) {
      // Un ItemPedido pertenece a un Pedido
      ItemPedido.belongsTo(models.Pedido, {
        foreignKey: 'pedidoId',
        as: 'pedido'
      });

      // Un ItemPedido pertenece a un Producto
      ItemPedido.belongsTo(models.Producto, {
        foreignKey: 'productoId',
        as: 'producto'
      });
    }
  }
  ItemPedido.init({
    pedidoId: DataTypes.INTEGER,
    productoId: DataTypes.INTEGER,
    cantidad: DataTypes.INTEGER,
    precio: DataTypes.DECIMAL,
    subtotal: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'ItemPedido',
  });
  return ItemPedido;
};