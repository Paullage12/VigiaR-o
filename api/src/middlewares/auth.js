const jwt = require('jsonwebtoken');
const env = require('../config/env');
const usersRepository = require('../repositories/users.repository');
const AppError = require('../utils/app-error');

module.exports = async (req, res, next) => {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return next(new AppError('Se requiere autenticación', 401));

  try {
    const payload = jwt.verify(match[1], env.jwtSecret);
    const userId = Number(payload.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      throw new AppError('Token inválido o expirado', 401);
    }

    const user = await usersRepository.findPublicById(userId);
    if (!user || !user.activo) {
      throw new AppError('La cuenta no está disponible', 401);
    }
    req.user = user;
    return next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    return next(new AppError('Token inválido o expirado', 401));
  }
};
