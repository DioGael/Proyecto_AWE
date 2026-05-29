const Category = require('../models/Category');
const { validationResult } = require('express-validator');

// Obtener todas las categorías (público)
exports.getCategories = async (req, res) => {
  try {
    const categorias = await Category.find().sort({ nombre: 1 });
    res.json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener categorías' });
  }
};

// Obtener una categoría por ID
exports.getCategoryById = async (req, res) => {
  try {
    const categoria = await Category.findById(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    }
    res.json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener categoría' });
  }
};

// Crear categoría (solo admin)
exports.createCategory = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { nombre, descripcion } = req.body;

    const categoriaExistente = await Category.findOne({ nombre });
    if (categoriaExistente) {
      return res.status(400).json({ mensaje: 'Ya existe una categoría con ese nombre' });
    }

    const nuevaCategoria = new Category({ nombre, descripcion });
    await nuevaCategoria.save();

    res.status(201).json(nuevaCategoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear categoría' });
  }
};

// Actualizar categoría (solo admin)
exports.updateCategory = async (req, res) => {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    const { nombre, descripcion } = req.body;

    const categoria = await Category.findByIdAndUpdate(
      req.params.id,
      { nombre, descripcion },
      { new: true, runValidators: true }
    );

    if (!categoria) {
      return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    }

    res.json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar categoría' });
  }
};

// Eliminar categoría (solo admin)
exports.deleteCategory = async (req, res) => {
  try {
    const categoria = await Category.findByIdAndDelete(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    }
    res.json({ mensaje: 'Categoría eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar categoría' });
  }
};