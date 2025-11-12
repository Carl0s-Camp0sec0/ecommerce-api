'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Direccion extends Model {
    static associate(models) {
      // Una Direccion pertenece a un Cliente
      Direccion.belongsTo(models.Cliente, {
        foreignKey: 'clienteId',
        as: 'cliente'
      });

      // Una Direccion puede tener muchos Envios
      Direccion.hasMany(models.Envio, {
        foreignKey: 'direccionId',
        as: 'envios'
      });
    }
  }
  Direccion.init({
    clienteId: DataTypes.INTEGER,
    tipo: DataTypes.STRING,
    direccion: DataTypes.TEXT,
    ciudad: DataTypes.STRING,
    codigoPostal: DataTypes.STRING,
    principal: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Direccion',
  });
  return Direccion;
};