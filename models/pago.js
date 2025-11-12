'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Pago extends Model {
    static associate(models) {
      // Un Pago pertenece a un Pedido (One-to-One)
      Pago.belongsTo(models.Pedido, {
        foreignKey: 'pedidoId',
        as: 'pedido'
      });
    }
  }
  Pago.init({
    pedidoId: DataTypes.INTEGER,
    metodoPago: DataTypes.STRING,
    monto: DataTypes.DECIMAL,
    estado: DataTypes.STRING,
    fechaPago: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Pago',
  });
  return Pago;
};