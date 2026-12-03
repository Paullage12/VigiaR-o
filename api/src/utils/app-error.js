class AppError extends Error {
  constructor(message, statusCode = 500, detalles = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.detalles = detalles;
  }
}

module.exports = AppError;
