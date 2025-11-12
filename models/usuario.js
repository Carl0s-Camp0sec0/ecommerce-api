'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Usuario extends Model {
    static associate(models) {
      // Un Usuario puede tener muchos Roles (Many-to-Many)
      Usuario.belongsToMany(models.Role, { 
        through: models.UsuarioRole, 
        foreignKey: 'usuarioId',
        otherKey: 'roleId',
        as: 'roles'
      });
    }
  }
  Usuario.init({
    nombre: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    activo: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Usuario',
  });
  return Usuario;
};