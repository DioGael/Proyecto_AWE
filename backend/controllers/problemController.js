const mongoose = require('mongoose'); 
const Problem = require('../models/Problem');
const { validationResult } = require('express-validator');

// Obtener todos los problemas (público, con filtros)
exports.getProblems = async (req, res) => {
  try {
    const { categoria, dificultad, buscar, pagina = 1, limite = 10 } = req.query;
    
    const filtro = { activo: true };
    
    if (categoria) filtro.categorias = categoria;
    if (dificultad) filtro.dificultad = dificultad;
    if (buscar) filtro.titulo = { $regex: buscar, $options: 'i' };

    const skip = (parseInt(pagina) - 1) * parseInt(limite);

    const problemas = await Problem.find(filtro)
      .populate('categorias', 'nombre')
      .populate('creadoPor', 'nombre apellidos')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limite));

    const total = await Problem.countDocuments(filtro);

    res.json({
      problemas,
      pagina: parseInt(pagina),
      totalPaginas: Math.ceil(total / parseInt(limite)),
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener problemas' });
  }
};

// Obtener un problema por ID (público)
exports.getProblemById = async (req, res) => {
  try {
    // Validar que el ID tenga formato de ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ mensaje: 'ID de problema no válido' });
    }

    const problema = await Problem.findById(req.params.id)
      .populate('categorias', 'nombre')
      .populate('creadoPor', 'nombre apellidos');
    
    if (!problema || !problema.activo) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }
    
    res.json(problema);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener problema' });
  }
};

// Crear problema (profesor y admin)
exports.createProblem = async (req, res) => {
  console.log('===== createProblem BODY =====');
  console.log(req.body);
  console.log('categorias:', req.body.categorias, typeof req.body.categorias);
  console.log('ejemplos:', req.body.ejemplos, typeof req.body.ejemplos);
  try {
    const errores = validationResult(req);
    
    if (!errores.isEmpty()) {
      console.log('Errores de validación:', errores.array()); 
      return res.status(400).json({ errores: errores.array() });
    }
    
    const { titulo, descripcion, dificultad, restricciones } = req.body;
    const parseArray = (field) => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      try {
        return JSON.parse(field);
      } catch (e) {
        console.error('Error al parsear campo:', field, e.message);
        return [];
      }
    };
    const categorias = parseArray(req.body.categorias);
    const ejemplos = parseArray(req.body.ejemplos);
    const upload = require('../middlewares/upload');
    const nuevoProblema = new Problem({
      titulo,
      descripcion,
      dificultad,
      categorias,
      ejemplos,
      restricciones,
      creadoPor: req.userId,
      imagenes: req.files ? req.files.map(f => '/uploads/' + f.filename) : []
    });

    if (req.files && req.files.length > 0) {
      nuevoProblema.imagenes = req.files.map(file => '/uploads/' + file.filename);
    }
    await nuevoProblema.save();
    
    const problemaPopulado = await Problem.findById(nuevoProblema._id)
      .populate('categorias', 'nombre')
      .populate('creadoPor', 'nombre apellidos');

    res.status(201).json(problemaPopulado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear problema' });
  }
};

// Actualizar problema (profesor creador o admin)
exports.updateProblem = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const problema = await Problem.findById(req.params.id);
    
    if (!problema) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }

    // Pueden editar: el creador, cualquier profesor o un admin
    if (problema.creadoPor.toString() !== req.userId && req.userRole !== 'admin' && req.userRole !== 'profesor') {
      return res.status(403).json({ mensaje: 'No tienes permiso para editar este problema' });
    }

    const { titulo, descripcion, dificultad, restricciones } = req.body;
    const parseArray = (field) => {
      if (!field) return [];
      if (Array.isArray(field)) return field;
      try {
        return JSON.parse(field);
      } catch (e) {
        console.error('Error al parsear campo:', field, e.message);
        return [];
      }
    };
    const categorias = parseArray(req.body.categorias);
    const ejemplos = parseArray(req.body.ejemplos);
    const problemaActualizado = await Problem.findByIdAndUpdate(
      req.params.id,
      { titulo, descripcion, dificultad, categorias, ejemplos, restricciones },
      { new: true, runValidators: true }
    )
    .populate('categorias', 'nombre')
    .populate('creadoPor', 'nombre apellidos');
    if (req.files && req.files.length > 0) {
      updateData.imagenes = req.files.map(f => '/uploads/' + f.filename);
    }
    res.json(problemaActualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar problema' });
  }
};

// Eliminar problema (soft delete, profesor creador o admin)
exports.deleteProblem = async (req, res) => {
  try {
    const problema = await Problem.findById(req.params.id);
    
    if (!problema) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }
    
    // Solo el creador, un profesor o un admin pueden eliminar
    if (problema.creadoPor.toString() !== req.userId && req.userRole !== 'admin' && req.userRole !== 'profesor') {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar este problema' });
    }

    problema.activo = false;
    await problema.save();

    res.json({ mensaje: 'Problema eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar problema' });
  }
};