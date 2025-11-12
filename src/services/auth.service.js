// src/services/auth.service.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario, Role } = require('../../models');

class AuthService {
  
  // Registrar usuario
  static async registrarUsuario(datos) {
    const { nombre, email, password } = datos;

    // Verificar si el usuario ya existe
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      throw new Error('El email ya está registrado');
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

    // Asignar rol por defecto (cliente)
    const roleCliente = await Role.findOne({ where: { nombre: 'cliente' } });
    if (roleCliente) {
      await nuevoUsuario.addRole(roleCliente);
    }

    // Generar token
    const token = this.generarToken({
      id: nuevoUsuario.id,
      email: nuevoUsuario.email,
      role: 'cliente'
    });

    return {
      usuario: {
        id: nuevoUsuario.id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email
      },
      token
    };
  }

  // Login usuario
  static async loginUsuario(datos) {
    const { email, password } = datos;

    // Buscar usuario con roles
    const usuario = await Usuario.findOne({
      where: { email, activo: true },
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['nombre']
      }]
    });

    if (!usuario) {
      throw new Error('Credenciales inválidas');
    }

    // Verificar password
    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      throw new Error('Credenciales inválidas');
    }

    // Obtener rol principal
    const rolePrincipal = usuario.roles?.[0]?.nombre || 'cliente';

    // Generar token
    const token = this.generarToken({
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      role: rolePrincipal
    });

    return {
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        role: rolePrincipal
      },
      token
    };
  }

  // Refresh token
  static async refreshToken(token) {
    if (!token) {
      throw new Error('Token requerido');
    }

    // Verificar token actual
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Buscar usuario actualizado
    const usuario = await Usuario.findByPk(decoded.id, {
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['nombre']
      }]
    });

    if (!usuario || !usuario.activo) {
      throw new Error('Usuario no válido');
    }

    // Generar nuevo token
    const nuevoToken = this.generarToken({
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      role: usuario.roles?.[0]?.nombre || 'cliente'
    });

    return { token: nuevoToken };
  }

  // Obtener perfil
  static async obtenerPerfil(usuarioId) {
    const usuario = await Usuario.findByPk(usuarioId, {
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['nombre', 'descripcion']
      }],
      attributes: { exclude: ['password'] }
    });

    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    return usuario;
  }

  // Generar token JWT
  static generarToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });
  }
}

module.exports = AuthService;