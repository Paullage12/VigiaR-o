const AppError = require('../utils/app-error');

module.exports = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.rol)) {
    return next(new AppError('No tienes permiso para esta acción', 403));
  }
  return next();
};
