const pool = require('../config/database');

async function list(active) {
  const [rows] = await pool.execute(
    `SELECT a.id, a.nivel, a.activa, a.creada_en,
            s.id AS sector_id, s.nombre AS sector, s.distrito, s.rio, s.cota_m,
            l.id AS lectura_id, l.nivel_m, l.fecha_hora AS lectura_fecha_hora
     FROM alertas a
     JOIN sectores s ON s.id = a.sector_id
     JOIN lecturas_nivel l ON l.id = a.lectura_id
     WHERE a.activa = ?
     ORDER BY FIELD(a.nivel, 'roja', 'naranja', 'amarilla'), a.creada_en DESC`,
    [active ? 1 : 0]
  );
  return rows;
}

module.exports = { list };
