'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    static associate(models) {
      // Un Role puede tener muchos Usuarios (Many-to-Many)
      Role.belongsToMany(models.Usuario, { 
        through: models.UsuarioRole, 
        foreignKey: 'roleId',
        otherKey: 'usuarioId',
        as: 'usuarios'
      });
    }
  }
  Role.init({
    nombre: DataTypes.STRING,
    descripcion: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Role',
  });
  return Role;
};