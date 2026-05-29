const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre de la lista es obligatorio'],
    trim: true,
    maxlength: 100
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemas: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem'
  }],
  tipo: {
    type: String,
    enum: ['favoritos', 'estudio', 'personalizada'],
    default: 'personalizada'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Playlist', playlistSchema);