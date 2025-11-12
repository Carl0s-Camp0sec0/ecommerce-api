'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Pedido extends Model {
    static associate(models) {
      // Un Pedido pertenece a un Cliente
      Pedido.belongsTo(models.Cliente, {
        foreignKey: 'clienteId',
        as: 'cliente'
      });

      // Un Pedido tiene muchos ItemPedido
      Pedido.hasMany(models.ItemPedido, {
        foreignKey: 'pedidoId',
        as: 'items'
      });

      // Un Pedido tiene un Pago (One-to-One)
      Pedido.hasOne(models.Pago, {
        foreignKey: 'pedidoId',
        as: 'pago'
      });

      // Un Pedido tiene un Envio (One-to-One)
      Pedido.hasOne(models.Envio, {
        foreignKey: 'pedidoId',
        as: 'envio'
      });
    }
  }
  Pedido.init({
    clienteId: DataTypes.INTEGER,
    total: DataTypes.DECIMAL,
    estado: DataTypes.STRING,
    fechaPedido: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Pedido',
  });
  return Pedido;
};