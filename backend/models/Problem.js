const mongoose = require('mongoose');

const ejemploSchema = new mongoose.Schema({
  entrada: { type: String, required: true },
  salida:  { type: String, required: true }
}, { _id: false });

const problemSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, 'El título es obligatorio'],
    trim: true,
    maxlength: 150
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria']
  },
  dificultad: {
    type: String,
    enum: ['fácil', 'medio', 'difícil'],
    default: 'medio'
  },
  categorias: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  ejemplos: [ejemploSchema],
  restricciones: {
    type: String,
    default: ''
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activo: {
    type: Boolean,
    default: true
  },
  imagenes: [{ type: String }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Problem', problemSchema);