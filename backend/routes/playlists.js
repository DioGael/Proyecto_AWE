const express = require('express');
const router = express.Router();
const playlistController = require('../controllers/playlistController');
const { isAuthenticated } = require('../middlewares/auth');
const { playlistValidator } = require('../middlewares/validators');

// Todas las rutas requieren autenticación (alumno, profesor o admin)
router.use(isAuthenticated);

// Obtener playlists del usuario
router.get('/', playlistController.getMyPlaylists);

// Obtener playlist por ID
router.get('/:id', playlistController.getPlaylistById);

// Crear playlist
router.post('/', playlistValidator, playlistController.createPlaylist);

// Actualizar playlist (nombre y tipo)
router.put('/:id', playlistValidator, playlistController.updatePlaylist);

// Agregar problema a playlist
router.post('/add-problem', playlistController.addProblemToPlaylist);

// Quitar problema de playlist
router.post('/remove-problem', playlistController.removeProblemFromPlaylist);

// Eliminar playlist
router.delete('/:id', playlistController.deletePlaylist);

module.exports = router;