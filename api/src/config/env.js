const path = require('node:path');
const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config({ path: process.env.ENV_FILE || path.resolve(__dirname, '../../../.env') });

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  MYSQL_HOST: z.string().default('127.0.0.1'),
  MYSQL_PORT: z.coerce.number().int().positive().default(3306),
  MYSQL_DATABASE: z.string().min(1).default('vigiario'),
  MYSQL_USER: z.string().min(1).default('vigiario'),
  MYSQL_PASSWORD: z.string().default(''),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
  CORS_ORIGIN: z.string().default('http://localhost:5173')
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Configuración inválida: ${details.join('; ')}`);
}

module.exports = {
  port: parsed.data.PORT,
  mysql: {
    host: parsed.data.MYSQL_HOST,
    port: parsed.data.MYSQL_PORT,
    database: parsed.data.MYSQL_DATABASE,
    user: parsed.data.MYSQL_USER,
    password: parsed.data.MYSQL_PASSWORD
  },
  jwtSecret: parsed.data.JWT_SECRET,
  corsOrigin: parsed.data.CORS_ORIGIN
};
