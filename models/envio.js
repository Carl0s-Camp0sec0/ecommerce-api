'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Envio extends Model {
    static associate(models) {
      // Un Envio pertenece a un Pedido (One-to-One)
      Envio.belongsTo(models.Pedido, {
        foreignKey: 'pedidoId',
        as: 'pedido'
      });

      // Un Envio pertenece a una Direccion
      Envio.belongsTo(models.Direccion, {
        foreignKey: 'direccionId',
        as: 'direccion'
      });
    }
  }
  Envio.init({
    pedidoId: DataTypes.INTEGER,
    direccionId: DataTypes.INTEGER,
    empresa: DataTypes.STRING,
    numeroGuia: DataTypes.STRING,
    estado: DataTypes.STRING,
    fechaEnvio: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Envio',
  });
  return Envio;
};