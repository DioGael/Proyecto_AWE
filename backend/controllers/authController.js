const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Generar token JWT
const generarToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Registro de usuario
exports.register = async (req, res) => {
  try {
    // Validar errores de express-validator
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { nombre, apellidos, email, password, role, institucion, especializacion } = req.body;

    // Verificar si el email ya existe
    const usuarioExistente = await User.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    }

    // Solo se permiten roles alumno y profesor por registro público
    if (role && !['alumno', 'profesor'].includes(role)) {
      return res.status(400).json({ mensaje: 'Rol no válido' });
    }

    const nuevoUsuario = new User({
      nombre,
      apellidos,
      email,
      password,
      role: role || 'alumno',
      institucion: institucion || '',
      especializacion: role === 'profesor' ? especializacion || '' : '',
      estado: role === 'profesor' ? 'pendiente' : 'activo'
    });

    await nuevoUsuario.save();

    // Si es alumno, generamos token y lo autenticamos directamente
    if (nuevoUsuario.role === 'alumno') {
      const token = generarToken(nuevoUsuario._id, nuevoUsuario.role);
      return res.status(201).json({
        mensaje: 'Registro exitoso',
        token,
        usuario: {
          id: nuevoUsuario._id,
          nombre: nuevoUsuario.nombre,
          email: nuevoUsuario.email,
          role: nuevoUsuario.role
        }
      });
    }

    // Si es profesor, queda pendiente de aprobación
    res.status(201).json({
      mensaje: 'Solicitud de registro enviada. Un administrador debe aprobar tu cuenta.'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

// Inicio de sesión
exports.login = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { email, password } = req.body;

    // Buscar usuario incluyendo el password (que por defecto no se incluye)
    const usuario = await User.findOne({ email }).select('+password');

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const passwordValido = await usuario.comparePassword(password);
    if (!passwordValido) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    // Verificar estado
    if (usuario.estado !== 'activo') {
      return res.status(403).json({ mensaje: 'Cuenta no activa. Contacta al administrador.' });
    }

    // Generar token
    const token = generarToken(usuario._id, usuario.role);

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        role: usuario.role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};