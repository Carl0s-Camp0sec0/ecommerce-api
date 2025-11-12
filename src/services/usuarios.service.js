// src/services/usuarios.service.js
const bcrypt = require('bcryptjs');
const { Usuario, Role, UsuarioRole } = require('../../models');
const { Op } = require('sequelize');

class UsuariosService {
  
  // Obtener todos los usuarios
  static async obtenerTodos(filtros) {
    const { 
      page = 1, 
      limit = 10, 
      search,
      role,
      activo = true 
    } = filtros;
    
    const offset = (page - 1) * limit;
    
    // Construir filtros
    const whereClause = { activo };
    
    if (search) {
      whereClause[Op.or] = [
        { nombre: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const includeOptions = [
      {
        model: Role,
        as: 'roles',
        attributes: ['id', 'nombre', 'descripcion'],
        through: { attributes: [] }
      }
    ];

    // Filtrar por rol si se especifica
    if (role) {
      includeOptions[0].where = { nombre: role };
      includeOptions[0].required = true;
    }

    const usuarios = await Usuario.findAndCountAll({
      where: whereClause,
      include: includeOptions,
      attributes: { exclude: ['password'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return {
      usuarios: usuarios.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: usuarios.count,
        totalPages: Math.ceil(usuarios.count / limit)
      },
      filtros: { search, role }
    };
  }

  // Obtener usuario por ID
  static async obtenerPorId(id) {
    const usuario = await Usuario.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'nombre', 'descripcion'],
          through: { attributes: [] }
        }
      ],
      attributes: { exclude: ['password'] }
    });

    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    return usuario;
  }

  // Crear usuario
  static async crear(datos) {
    const { nombre, email, password, roles = ['cliente'] } = datos;

    // Verificar que no existe un usuario con el mismo email
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      throw new Error('Ya existe un usuario con ese email');
    }

    // Verificar que los roles existen
    const rolesValidos = await Role.findAll({
      where: { nombre: { [Op.in]: roles } }
    });

    if (rolesValidos.length !== roles.length) {
      const rolesDisponibles = await Role.findAll({ attributes: ['nombre'] });
      throw new Error(`Uno o más roles no son válidos. Roles disponibles: ${rolesDisponibles.map(r => r.nombre).join(', ')}`);
    }

    // Hash del password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Crear usuario
    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password: hashedPassword,
      activo: true
    });

    // Asignar roles
    await nuevoUsuario.setRoles(rolesValidos);

    // Obtener usuario completo (sin password)
    const usuarioCompleto = await this.obtenerPorId(nuevoUsuario.id);
    return usuarioCompleto;
  }

  // Actualizar usuario
  static async actualizar(id, datos) {
    const { nombre, email, password, roles } = datos;

    const usuario = await Usuario.findOne({
      where: { id, activo: true }
    });
    
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    // Verificar email único (excluyendo el usuario actual)
    if (email && email !== usuario.email) {
      const usuarioConEmail = await Usuario.findOne({
        where: { 
          email,
          id: { [Op.ne]: id }
        }
      });
      
      if (usuarioConEmail) {
        throw new Error('Ya existe un usuario con ese email');
      }
    }

    // Preparar datos para actualizar
    const datosActualizacion = {
      nombre: nombre || usuario.nombre,
      email: email || usuario.email
    };

    // Hash nuevo password si se proporciona
    if (password) {
      datosActualizacion.password = await bcrypt.hash(password, 12);
    }

    await usuario.update(datosActualizacion);

    // Actualizar roles si se especifican
    if (roles && Array.isArray(roles)) {
      const rolesValidos = await Role.findAll({
        where: { nombre: { [Op.in]: roles } }
      });
      
      if (rolesValidos.length === roles.length) {
        await usuario.setRoles(rolesValidos);
      }
    }

    // Obtener usuario actualizado
    const usuarioActualizado = await this.obtenerPorId(id);
    return usuarioActualizado;
  }

  // Eliminar usuario
  static async eliminar(id, usuarioActual) {
    const usuario = await Usuario.findOne({
      where: { id, activo: true }
    });
    
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    // No permitir eliminar al propio usuario admin
    if (parseInt(id) === usuarioActual.id) {
      throw new Error('No puedes eliminar tu propio usuario');
    }

    // Soft delete
    await usuario.update({ activo: false });
    
    return true;
  }

  // Actualizar roles de usuario
  static async actualizarRoles(id, roles) {
    if (!roles || !Array.isArray(roles)) {
      throw new Error('Se requiere un array de roles');
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    // Verificar que los roles existen
    const rolesValidos = await Role.findAll({
      where: { nombre: { [Op.in]: roles } }
    });

    if (rolesValidos.length !== roles.length) {
      const rolesDisponibles = await Role.findAll({ attributes: ['nombre'] });
      throw new Error(`Uno o más roles no son válidos. Roles disponibles: ${rolesDisponibles.map(r => r.nombre).join(', ')}`);
    }

    // Asignar nuevos roles
    await usuario.setRoles(rolesValidos);

    // Obtener usuario con roles actualizados
    const usuarioActualizado = await this.obtenerPorId(id);
    return usuarioActualizado;
  }

  // Obtener todos los roles disponibles
  static async obtenerRoles() {
    const roles = await Role.findAll({
      attributes: ['id', 'nombre', 'descripcion'],
      order: [['nombre', 'ASC']]
    });

    return roles;
  }

  // Cambiar contraseña
  static async cambiarPassword(id, datos) {
    const { password, confirmarPassword } = datos;

    if (!password || password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }

    if (password !== confirmarPassword) {
      throw new Error('Las contraseñas no coinciden');
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await usuario.update({ password: hashedPassword });

    return true;
  }

  // Obtener estadísticas de usuarios
  static async obtenerEstadisticas() {
    const totalUsuarios = await Usuario.count({ where: { activo: true } });
    
    const usuariosPorRol = await Role.findAll({
      include: [
        {
          model: Usuario,
          as: 'usuarios',
          where: { activo: true },
          required: false,
          attributes: ['id']
        }
      ]
    });

    const estadisticasRoles = usuariosPorRol.map(role => ({
      rol: role.nombre,
      cantidad: role.usuarios?.length || 0
    }));

    const usuariosRecientes = await Usuario.count({
      where: {
        activo: true,
        createdAt: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Últimos 30 días
        }
      }
    });

    return {
      totalUsuarios,
      estadisticasRoles,
      usuariosRecientes,
      fechaConsulta: new Date().toISOString()
    };
  }
}

module.exports = UsuariosService;