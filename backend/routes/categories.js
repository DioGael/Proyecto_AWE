const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { isAuthenticated, hasRole } = require('../middlewares/auth');
const { categoryValidator } = require('../middlewares/validators');

// Rutas públicas (lectura)
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);

// Rutas protegidas (solo admin y profesores)
router.post('/', isAuthenticated, hasRole('admin', 'profesor'), categoryValidator, categoryController.createCategory);
router.put('/:id', isAuthenticated, hasRole('admin', 'profesor'), categoryValidator, categoryController.updateCategory);
router.delete('/:id', isAuthenticated, hasRole('admin', 'profesor'), categoryController.deleteCategory);

module.exports = router;