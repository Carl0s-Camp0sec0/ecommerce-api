'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class UsuarioRole extends Model {
    static associate(models) {
      // Tabla intermedia - no necesita relaciones adicionales
      // Las relaciones se manejan en Usuario y Role
    }
  }
  UsuarioRole.init({
    usuarioId: DataTypes.INTEGER,
    roleId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'UsuarioRole',
  });
  return UsuarioRole;
};