const app = require('./app');
const pool = require('./config/database');
const env = require('./config/env');

async function start() {
  await pool.query('SELECT 1');
  const server = app.listen(env.port, () => {
    process.stdout.write(`VigíaRío API escuchando en el puerto ${env.port}\n`);
  });

  const shutdown = () => {
    server.close(async (error) => {
      try {
        await pool.end();
      } catch (closeError) {
        process.stderr.write(`${closeError.stack || closeError}\n`);
        process.exitCode = 1;
      }
      if (error) {
        process.stderr.write(`${error.stack || error}\n`);
        process.exitCode = 1;
      }
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch(async (error) => {
  process.stderr.write(`No se pudo iniciar la API: ${error.message}\n`);
  await pool.end();
  process.exitCode = 1;
});
