const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre de la categoría es obligatorio'],
    unique: true,
    trim: true,
    maxlength: 50
  },
  descripcion: {
    type: String,
    default: '',
    maxlength: 200
  }
}, {
  timestamps: true   // Agrega createdAt y updatedAt automáticamente
});

module.exports = mongoose.model('Category', categorySchema);