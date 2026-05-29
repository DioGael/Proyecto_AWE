const User = require('../models/User');

// Obtener todos los usuarios (solo admin)
exports.getAllUsers = async (req, res) => {
  try {
    const { role, estado, buscar } = req.query;
    const filtro = {};
    if (role) filtro.role = role;
    if (estado) filtro.estado = estado;
    if (buscar) {
      filtro.$or = [
        { nombre: { $regex: buscar, $options: 'i' } },
        { apellidos: { $regex: buscar, $options: 'i' } },
        { email: { $regex: buscar, $options: 'i' } }
      ];
    }
    const usuarios = await User.find(filtro).select('-password');
    res.json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
};

// Obtener un usuario por ID
exports.getUserById = async (req, res) => {
  try {
    // Solo el propio usuario o un admin pueden ver los datos
    if (req.userRole !== 'admin' && req.params.id !== req.userId) {
      return res.status(403).json({ mensaje: 'No puedes ver este perfil' });
    }
    const usuario = await User.findById(req.params.id).select('-password');
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener usuario' });
  }
};

// Aprobar profesor (cambiar estado de pendiente a activo)
exports.approveProfessor = async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    if (usuario.role !== 'profesor' || usuario.estado !== 'pendiente') {
      return res.status(400).json({ mensaje: 'El usuario no es un profesor pendiente de aprobación' });
    }
    usuario.estado = 'activo';
    await usuario.save();
    res.json({ mensaje: 'Profesor aprobado exitosamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al aprobar profesor' });
  }
};

// Cambiar rol o estado de un usuario (admin)
exports.updateUser = async (req, res) => {
  try {
    // Solo el propio usuario o un admin pueden actualizar
    if (req.userRole !== 'admin' && req.params.id !== req.userId) {
      return res.status(403).json({ mensaje: 'No puedes modificar este perfil' });
    }

    const { role, estado, nombre, apellidos, email, institucion, especializacion } = req.body;
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    // Un usuario no admin no puede cambiar su propio rol o estado
    if (req.userRole !== 'admin') {
      if (role || estado) {
        return res.status(403).json({ mensaje: 'No puedes modificar tu rol o estado' });
      }
    }

    if (role && req.userRole === 'admin') usuario.role = role;
    if (estado && req.userRole === 'admin') usuario.estado = estado;
    if (nombre) usuario.nombre = nombre;
    if (apellidos) usuario.apellidos = apellidos;
    if (email) usuario.email = email;
    if (institucion !== undefined) usuario.institucion = institucion;
    if (especializacion !== undefined) usuario.especializacion = especializacion;

    await usuario.save();
    res.json({ mensaje: 'Usuario actualizado', usuario: { ...usuario._doc, password: undefined } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar usuario' });
  }
};

// Eliminar usuario (solo admin)
exports.deleteUser = async (req, res) => {
  try {
    const usuario = await User.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar usuario' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    // Solo el propio usuario puede cambiar su contraseña
    if (req.params.id !== req.userId) {
      return res.status(403).json({ mensaje: 'No puedes cambiar la contraseña de otro usuario' });
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ mensaje: 'Debes proporcionar la contraseña actual y la nueva' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ mensaje: 'La nueva contraseña debe tener al menos 6 caracteres' });
    }

    // Buscar usuario con password incluido
    const usuario = await User.findById(req.params.id).select('+password');
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    // Verificar contraseña actual
    const passwordValido = await usuario.comparePassword(currentPassword);
    if (!passwordValido) {
      return res.status(400).json({ mensaje: 'La contraseña actual es incorrecta' });
    }

    // Asignar nueva contraseña y guardar (el hook pre-save la hasheará)
    usuario.password = newPassword;
    await usuario.save();

    res.json({ mensaje: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al cambiar la contraseña' });
  }
};