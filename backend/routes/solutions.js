const express = require('express');
const router = express.Router();
const solutionController = require('../controllers/solutionController');
const { isAuthenticated, hasRole } = require('../middlewares/auth');
const { solutionValidator } = require('../middlewares/validators');

// Obtener soluciones de un problema (autenticado)
router.get('/problema/:problemaId', isAuthenticated, solutionController.getSolutionsByProblem);

// Obtener solución por ID (autenticado, visibilidad controlada en controlador)
router.get('/:id', isAuthenticated, solutionController.getSolutionById);

// Crear solución (cualquier usuario autenticado: alumno, profesor, admin)
router.post('/', isAuthenticated, solutionValidator, solutionController.createSolution);

// Actualizar solución (creador o admin)
router.put('/:id', isAuthenticated, solutionController.updateSolution);

// Eliminar solución (creador o admin)
router.delete('/:id', isAuthenticated, solutionController.deleteSolution);

// Aprobar solución (profesor y admin)
router.put('/:id/approve', isAuthenticated, hasRole('profesor', 'admin'), solutionController.approveSolution);

// Rechazar solución (profesor y admin)
router.put('/:id/reject', isAuthenticated, hasRole('profesor', 'admin'), solutionController.rejectSolution);

module.exports = router;