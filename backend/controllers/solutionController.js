const Solution = require('../models/Solution');
const Problem = require('../models/Problem');
const { validationResult } = require('express-validator');

// Obtener soluciones de un problema (requiere autenticación)
exports.getSolutionsByProblem = async (req, res) => {
  try {
    const { problemaId } = req.params;

    const problema = await Problem.findById(problemaId);
    if (!problema || !problema.activo) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }

    // Construir filtro según rol
    const filtro = { problema: problemaId };
    if (req.userRole === 'alumno') {
      // Alumno: ve soluciones aprobadas y las suyas propias (aunque estén pendientes)
      filtro.$or = [
        { estado: 'aprobado' },
        { creadoPor: req.userId }
      ];
    } else if (req.userRole === 'profesor' || req.userRole === 'admin') {
      // Profesor/admin: ven todas las soluciones
    } else {
      // Si por alguna razón no hay rol, solo aprobadas
      filtro.estado = 'aprobado';
    }

    const soluciones = await Solution.find(filtro)
      .populate('creadoPor', 'nombre apellidos role')
      .populate('validadoPor', 'nombre apellidos')
      .sort({ createdAt: -1 });

    res.json(soluciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener soluciones' });
  }
};

// Obtener una solución por ID
exports.getSolutionById = async (req, res) => {
  try {
    const solucion = await Solution.findById(req.params.id)
      .populate('creadoPor', 'nombre apellidos role')
      .populate('validadoPor', 'nombre apellidos')
      .populate('problema', 'titulo');

    if (!solucion) {
      return res.status(404).json({ mensaje: 'Solución no encontrada' });
    }

    // Verificar visibilidad: solo dueño, profesor o admin pueden ver pendientes/rechazadas
    if (solucion.estado !== 'aprobado' && 
        req.userId !== solucion.creadoPor._id.toString() && 
        req.userRole !== 'profesor' && req.userRole !== 'admin') {
      return res.status(403).json({ mensaje: 'No tienes permiso para ver esta solución' });
    }

    res.json(solucion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener solución' });
  }
};

// Crear solución (alumnos, profesores y admin)
exports.createSolution = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { problema, lenguaje, codigo, explicacion } = req.body;

    // Verificar que el problema existe
    const problemaExiste = await Problem.findById(problema);
    if (!problemaExiste || !problemaExiste.activo) {
      return res.status(404).json({ mensaje: 'Problema no encontrado' });
    }

    const nuevaSolucion = new Solution({
      problema,
      lenguaje,
      codigo,
      explicacion,
      creadoPor: req.userId,
      estado: (req.userRole === 'profesor' || req.userRole === 'admin') ? 'aprobado' : 'pendiente'
    });

    await nuevaSolucion.save();

    const solucionPopulada = await Solution.findById(nuevaSolucion._id)
      .populate('creadoPor', 'nombre apellidos role')
      .populate('validadoPor', 'nombre apellidos')
      .populate('problema', 'titulo');

    res.status(201).json(solucionPopulada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear solución' });
  }
};

// Actualizar solución (solo creador o admin)
exports.updateSolution = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const solucion = await Solution.findById(req.params.id);
    if (!solucion) {
      return res.status(404).json({ mensaje: 'Solución no encontrada' });
    }

    if (solucion.creadoPor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ mensaje: 'No tienes permiso para editar esta solución' });
    }

    const { lenguaje, codigo, explicacion } = req.body;

    const solucionActualizada = await Solution.findByIdAndUpdate(
      req.params.id,
      { lenguaje, codigo, explicacion },
      { new: true, runValidators: true }
    )
    .populate('creadoPor', 'nombre apellidos role')
    .populate('validadoPor', 'nombre apellidos')
    .populate('problema', 'titulo');

    res.json(solucionActualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar solución' });
  }
};

// Eliminar solución (creador o admin)
exports.deleteSolution = async (req, res) => {
  try {
    const solucion = await Solution.findById(req.params.id);
    if (!solucion) {
      return res.status(404).json({ mensaje: 'Solución no encontrada' });
    }

    if (solucion.creadoPor.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar esta solución' });
    }

    await Solution.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Solución eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar solución' });
  }
};

// Aprobar solución (profesor o admin)
exports.approveSolution = async (req, res) => {
  try {
    const solucion = await Solution.findById(req.params.id);
    if (!solucion) {
      return res.status(404).json({ mensaje: 'Solución no encontrada' });
    }
    if (solucion.estado !== 'pendiente') {
      return res.status(400).json({ mensaje: 'La solución no está pendiente de aprobación' });
    }

    solucion.estado = 'aprobado';
    solucion.validadoPor = req.userId;
    await solucion.save();

    res.json({ mensaje: 'Solución aprobada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al aprobar solución' });
  }
};

// Rechazar solución (profesor o admin)
exports.rejectSolution = async (req, res) => {
  try {
    const solucion = await Solution.findById(req.params.id);
    if (!solucion) {
      return res.status(404).json({ mensaje: 'Solución no encontrada' });
    }
    if (solucion.estado !== 'pendiente') {
      return res.status(400).json({ mensaje: 'La solución no está pendiente' });
    }

    solucion.estado = 'rechazado';
    solucion.validadoPor = req.userId;
    await solucion.save();

    res.json({ mensaje: 'Solución rechazada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al rechazar solución' });
  }
};