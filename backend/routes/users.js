const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated, hasRole } = require('../middlewares/auth');

// Todas las rutas requieren autenticación
router.use(isAuthenticated);

// Rutas solo para admin
router.get('/', hasRole('admin'), userController.getAllUsers);
router.put('/approve/:id', hasRole('admin'), userController.approveProfessor);
router.delete('/:id', hasRole('admin'), userController.deleteUser);

// Ruta para cambio de contraseña (propio usuario) - antes de /:id
router.put('/:id/password', userController.changePassword);

// Rutas de perfil (propio usuario o admin)
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);

module.exports = router;