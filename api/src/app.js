const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const logger = require('./middlewares/logger');
const errorHandler = require('./middlewares/error-handler');
const AppError = require('./utils/app-error');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '1mb' }));
app.use(logger);

app.get('/health', (req, res) => {
  res.json({ data: { status: 'ok' } });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/sectores', require('./routes/sectors.routes'));
app.use('/api/lecturas', require('./routes/readings.routes'));
app.use('/api/alertas', require('./routes/alerts.routes'));
app.use('/api/reportes', require('./routes/reports.routes'));
app.use('/api/estadisticas', require('./routes/statistics.routes'));
app.use('/api/usuarios', require('./routes/users.routes'));

app.use((req, res, next) => next(new AppError('Ruta no encontrada', 404)));
app.use(errorHandler);

module.exports = app;
