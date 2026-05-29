const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const { isAuthenticated, hasRole } = require('../middlewares/auth');
const { problemValidator } = require('../middlewares/validators');
const upload = require('../middlewares/upload');

// Rutas públicas (lectura)
router.get('/', problemController.getProblems);
router.get('/:id', problemController.getProblemById);

// Rutas protegidas (profesor y admin)
router.post('/', isAuthenticated, hasRole('profesor', 'admin'), upload.array('imagenes', 5), problemValidator, problemController.createProblem);
router.put('/:id', isAuthenticated, hasRole('profesor', 'admin'), upload.array('imagenes', 5), problemValidator, problemController.updateProblem);
router.delete('/:id', isAuthenticated, hasRole('profesor', 'admin'), problemController.deleteProblem);

module.exports = router;