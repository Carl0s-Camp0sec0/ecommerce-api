'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Review extends Model {
    static associate(models) {
      // Un Review pertenece a un Producto
      Review.belongsTo(models.Producto, {
        foreignKey: 'productoId',
        as: 'producto'
      });

      // Un Review pertenece a un Cliente
      Review.belongsTo(models.Cliente, {
        foreignKey: 'clienteId',
        as: 'cliente'
      });
    }
  }
  Review.init({
    productoId: DataTypes.INTEGER,
    clienteId: DataTypes.INTEGER,
    calificacion: DataTypes.INTEGER,
    comentario: DataTypes.TEXT,
    fechaReview: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Review',
  });
  return Review;
};