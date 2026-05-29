const Playlist = require('../models/Playlist');
const Problem = require('../models/Problem');
const { validationResult } = require('express-validator');

// Obtener todas las playlists del usuario autenticado
exports.getMyPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ usuario: req.userId })
      .populate('problemas', 'titulo dificultad')
      .sort({ createdAt: -1 });
    res.json(playlists);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener playlists' });
  }
};

// Obtener una playlist por ID (solo dueño o admin)
exports.getPlaylistById = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('problemas', 'titulo dificultad categorias')
      .populate('usuario', 'nombre apellidos');

    if (!playlist) {
      return res.status(404).json({ mensaje: 'Playlist no encontrada' });
    }

    if (playlist.usuario._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ mensaje: 'No tienes permiso para ver esta playlist' });
    }

    res.json(playlist);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener playlist' });
  }
};

// Crear playlist
exports.createPlaylist = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { nombre, tipo, problemas } = req.body;

    const nuevaPlaylist = new Playlist({
      nombre,
      usuario: req.userId,
      tipo: tipo || 'personalizada',
      problemas: problemas || []
    });

    await nuevaPlaylist.save();

    const playlistPopulada = await Playlist.findById(nuevaPlaylist._id)
      .populate('problemas', 'titulo dificultad');

    res.status(201).json(playlistPopulada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear playlist' });
  }
};

// Actualizar playlist (nombre y tipo)
exports.updatePlaylist = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({ mensaje: 'Playlist no encontrada' });
    }

    if (playlist.usuario.toString() !== req.userId) {
      return res.status(403).json({ mensaje: 'No tienes permiso para editar esta playlist' });
    }

    const { nombre, tipo } = req.body;

    playlist.nombre = nombre || playlist.nombre;
    playlist.tipo = tipo || playlist.tipo;
    await playlist.save();

    res.json(playlist);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar playlist' });
  }
};

// Agregar un problema a una playlist
exports.addProblemToPlaylist = async (req, res) => {
  try {
    const { playlistId, problemId } = req.body;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ mensaje: 'Playlist no encontrada' });
    }

    if (playlist.usuario.toString() !== req.userId) {
      return res.status(403).json({ mensaje: 'No tienes permiso para modificar esta playlist' });
    }

    const problema = await Problem.findById(problemId);
    if (!problema || !problema.activo) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }

    // Evitar duplicados
    if (playlist.problemas.includes(problemId)) {
      return res.status(400).json({ mensaje: 'El problema ya está en la playlist' });
    }

    playlist.problemas.push(problemId);
    await playlist.save();

    const playlistActualizada = await Playlist.findById(playlistId)
      .populate('problemas', 'titulo dificultad');

    res.json(playlistActualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al agregar problema' });
  }
};

// Quitar un problema de una playlist
exports.removeProblemFromPlaylist = async (req, res) => {
  try {
    const { playlistId, problemId } = req.body;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ mensaje: 'Playlist no encontrada' });
    }

    if (playlist.usuario.toString() !== req.userId) {
      return res.status(403).json({ mensaje: 'No tienes permiso para modificar esta playlist' });
    }

    playlist.problemas = playlist.problemas.filter(p => p.toString() !== problemId);
    await playlist.save();

    const playlistActualizada = await Playlist.findById(playlistId)
      .populate('problemas', 'titulo dificultad');

    res.json(playlistActualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al quitar problema' });
  }
};

// Eliminar playlist (dueño o admin)
exports.deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({ mensaje: 'Playlist no encontrada' });
    }

    if (playlist.usuario.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar esta playlist' });
    }

    await Playlist.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Playlist eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar playlist' });
  }
};
