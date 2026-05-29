const mongoose = require('mongoose');

const solutionSchema = new mongoose.Schema({
  problema: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  lenguaje: {
    type: String,
    required: [true, 'El lenguaje de programación es obligatorio'],
    trim: true
  },
  codigo: {
    type: String,
    required: [true, 'El código de la solución es obligatorio']
  },
  explicacion: {
    type: String,
    default: ''
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  estado: {
    type: String,
    enum: ['pendiente', 'aprobado', 'rechazado'],
    default: 'pendiente'
  },
  validadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Solution', solutionSchema);