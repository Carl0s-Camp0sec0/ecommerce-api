'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Descuento extends Model {
    static associate(models) {
      // Los descuentos son independientes por ahora
      // Podrías añadir relaciones con Pedidos si necesitas
      // tracking de qué descuentos se han aplicado a qué pedidos
    }
  }
  Descuento.init({
    codigo: DataTypes.STRING,
    descripcion: DataTypes.TEXT,
    tipo: DataTypes.STRING,
    valor: DataTypes.DECIMAL,
    fechaInicio: DataTypes.DATE,
    fechaFin: DataTypes.DATE,
    activo: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Descuento',
  });
  return Descuento;
};