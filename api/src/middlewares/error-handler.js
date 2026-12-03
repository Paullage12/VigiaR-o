const AppError = require('../utils/app-error');

module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: true,
      mensaje: 'La solicitud contiene datos inválidos',
      detalles: err.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensaje: issue.message
      }))
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: true,
      mensaje: 'El cuerpo JSON no es válido',
      detalles: []
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      error: true,
      mensaje: 'El recurso ya existe',
      detalles: []
    });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      error: true,
      mensaje: 'Una referencia no existe',
      detalles: []
    });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      error: true,
      mensaje: 'No se puede eliminar: hay registros relacionados',
      detalles: []
    });
  }

  const status = err instanceof AppError ? err.statusCode : 500;
  if (status >= 500) {
    process.stderr.write(`${err.stack || err}\n`);
  }
  return res.status(status).json({
    error: true,
    mensaje: status >= 500 ? 'Error interno del servidor' : err.message,
    detalles: err.detalles || []
  });
};
