const { z } = require('zod');

const rivers = ['Amazonas', 'Itaya', 'Nanay'];
const roles = ['admin', 'brigadista', 'vecino'];
const reportTypes = [
  'inundacion',
  'vivienda_afectada',
  'necesidad_agua',
  'necesidad_viveres',
  'evacuacion'
];
const reportStates = ['pendiente', 'en_atencion', 'atendido'];
const id = z.coerce.number().int().positive();
const dateFilter = z.string().regex(
  /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?)?$/,
  'Usa YYYY-MM-DD o YYYY-MM-DD HH:mm:ss'
);

const sectorFields = {
  nombre: z.string().trim().min(2).max(100),
  distrito: z.string().trim().min(2).max(60),
  rio: z.enum(rivers),
  cota_m: z.coerce.number().min(0).max(9999.99),
  latitud: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitud: z.coerce.number().min(-180).max(180).nullable().optional()
};

const reportFilters = z.object({
  estado: z.enum(reportStates).optional(),
  tipo: z.enum(reportTypes).optional(),
  sector: id.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});

module.exports = {
  authRegister: z.object({
    nombres: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(150).transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72).refine(
      (value) => Buffer.byteLength(value, 'utf8') <= 72,
      'La contraseña no puede exceder 72 bytes'
    )
  }),
  authLogin: z.object({
    email: z.string().trim().email().max(150).transform((value) => value.toLowerCase()),
    password: z.string().min(1).max(72)
  }),
  idParam: z.object({ id }),
  sectorCreate: z.object(sectorFields),
  sectorUpdate: z.object(sectorFields).partial().refine(
    (value) => Object.keys(value).length > 0,
    'Envía al menos un campo para actualizar'
  ),
  readingCreate: z.object({
    rio: z.enum(rivers),
    nivel_m: z.coerce.number().min(0).max(9999.99)
  }),
  readingsQuery: z.object({
    rio: z.enum(rivers).optional(),
    desde: dateFilter.optional(),
    hasta: dateFilter.optional()
  }).refine(
    (value) => !value.desde || !value.hasta || value.desde <= value.hasta,
    { path: ['hasta'], message: 'hasta debe ser igual o posterior a desde' }
  ),
  alertsQuery: z.object({
    activa: z.enum(['true', 'false']).default('true')
  }),
  reportCreate: z.object({
    sector_id: id,
    tipo: z.enum(reportTypes),
    descripcion: z.string().trim().min(5).max(5000),
    foto_url: z.string().url().max(255).nullable().optional()
  }),
  reportsQuery: reportFilters,
  reportState: z.object({
    estado: z.enum(reportStates),
    accion: z.string().trim().min(3).max(255)
  }),
  usersQuery: z.object({
    rol: z.enum(roles).optional(),
    activo: z.enum(['true', 'false']).optional()
  }),
  userUpdate: z.object({
    rol: z.enum(roles).optional(),
    activo: z.boolean().optional()
  }).refine(
    (value) => Object.keys(value).length > 0,
    'Envía rol, activo o ambos'
  )
};
