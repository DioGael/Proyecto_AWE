const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const UserSchema = new mongoose.Schema({
  nombre: String,
  apellidos: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['alumno', 'profesor', 'admin'] },
  estado: { type: String, default: 'activo' }
});

const User = mongoose.model('User', UserSchema);

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    const adminExists = await User.findOne({ email: 'admin@example.com' });
    if (adminExists) {
      console.log('El administrador ya existe.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const admin = new User({
      nombre: 'Admin',
      apellidos: 'Principal',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
      estado: 'activo'
    });

    await admin.save();
    console.log('✅ Administrador creado:');
    console.log('   Email: admin@example.com');
    console.log('   Contraseña: admin123');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seed();