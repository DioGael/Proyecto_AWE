const { body } = require('express-validator');

exports.registerValidator = [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim(),
  body('apellidos').notEmpty().withMessage('Los apellidos son obligatorios').trim(),
  body('email').isEmail().withMessage('Debe ser un correo válido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('role').optional().isIn(['alumno', 'profesor']).withMessage('Rol no válido')
];

exports.loginValidator = [
  body('email').isEmail().withMessage('Debe ser un correo válido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es obligatoria')
];

exports.categoryValidator = [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim().isLength({ max: 50 }).withMessage('Máximo 50 caracteres'),
  body('descripcion').optional().trim().isLength({ max: 200 }).withMessage('Máximo 200 caracteres')
];

exports.problemValidator = [
  body('titulo').notEmpty().withMessage('El título es obligatorio').trim().isLength({ max: 150 }),
  body('descripcion').notEmpty().withMessage('La descripción es obligatoria').trim(),
  body('dificultad').optional().isIn(['fácil', 'medio', 'difícil']),
  body('restricciones').optional().trim()
  // categorias y ejemplos se validarán manualmente en el controlador
];

exports.solutionValidator = [
  body('problema').notEmpty().withMessage('El ID del problema es obligatorio'),
  body('lenguaje').notEmpty().withMessage('El lenguaje es obligatorio').trim(),
  body('codigo').notEmpty().withMessage('El código es obligatorio'),
  body('explicacion').optional().trim()
];

exports.playlistValidator = [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio').trim().isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
  body('tipo').optional().isIn(['favoritos', 'estudio', 'personalizada']).withMessage('Tipo no válido'),
  body('problemas').optional().isArray().withMessage('Problemas debe ser un arreglo')
];