const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const usersRepository = require('../repositories/users.repository');
const AppError = require('../utils/app-error');

async function register(input) {
  const passwordHash = await bcrypt.hash(input.password, 12);
  return usersRepository.createNeighbor({
    nombres: input.nombres,
    email: input.email,
    passwordHash
  });
}

async function login({ email, password }) {
  const user = await usersRepository.findByEmail(email);
  if (!user || !user.activo || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError('Correo o contraseña incorrectos', 401);
  }

  const token = jwt.sign(
    { rol: user.rol },
    env.jwtSecret,
    { subject: String(user.id), expiresIn: '2h' }
  );
  return {
    token,
    expiresIn: 7200,
    usuario: {
      id: user.id,
      nombres: user.nombres,
      email: user.email,
      rol: user.rol
    }
  };
}

module.exports = { register, login };
