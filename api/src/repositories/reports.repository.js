const pool = require('../config/database');

async function create({ vecino_id, sector_id, tipo, descripcion, foto_url }) {
  const [result] = await pool.execute(
    `INSERT INTO reportes (vecino_id, sector_id, tipo, descripcion, foto_url)
     VALUES (?, ?, ?, ?, ?)`,
    [vecino_id, sector_id, tipo, descripcion, foto_url ?? null]
  );
  return findById(result.insertId);
}

async function list(filters, vecinoId) {
  const where = [];
  const params = [];
  if (filters.estado) {
    where.push('r.estado = ?');
    params.push(filters.estado);
  }
  if (filters.tipo) {
    where.push('r.tipo = ?');
    params.push(filters.tipo);
  }
  if (filters.sector) {
    where.push('r.sector_id = ?');
    params.push(filters.sector);
  }
  if (vecinoId !== undefined) {
    where.push('r.vecino_id = ?');
    params.push(vecinoId);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const offset = (filters.page - 1) * filters.limit;
  const [rows] = await pool.execute(
    `SELECT r.id, r.vecino_id, r.sector_id, r.tipo, r.descripcion, r.foto_url,
            r.estado, r.creado_en, s.nombre AS sector, s.distrito
     FROM reportes r
     JOIN sectores s ON s.id = r.sector_id
     ${clause}
     ORDER BY r.creado_en DESC
     LIMIT ? OFFSET ?`,
    [...params, filters.limit, offset]
  );
  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM reportes r ${clause}`,
    params
  );
  return {
    items: rows,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total: countRows[0].total,
      pages: Math.ceil(countRows[0].total / filters.limit)
    }
  };
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT r.id, r.vecino_id, r.sector_id, r.tipo, r.descripcion, r.foto_url,
            r.estado, r.creado_en, s.nombre AS sector, s.distrito
     FROM reportes r
     JOIN sectores s ON s.id = r.sector_id
     WHERE r.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function listAttentions(reportId) {
  const [rows] = await pool.execute(
    `SELECT a.id, a.reporte_id, a.brigadista_id, u.nombres AS brigadista,
            a.accion, a.fecha_hora
     FROM atenciones a
     JOIN usuarios u ON u.id = a.brigadista_id
     WHERE a.reporte_id = ?
     ORDER BY a.fecha_hora`,
    [reportId]
  );
  return rows;
}

async function updateStateWithAttention(
  { reportId, state, brigadistaId, action },
  allowedPreviousState
) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [reports] = await connection.execute(
      'SELECT id, estado FROM reportes WHERE id = ? FOR UPDATE',
      [reportId]
    );
    if (!reports[0]) {
      await connection.rollback();
      return { notFound: true };
    }
    if (reports[0].estado !== allowedPreviousState) {
      await connection.rollback();
      return { conflict: true, currentState: reports[0].estado };
    }

    await connection.execute(
      'UPDATE reportes SET estado = ? WHERE id = ?',
      [state, reportId]
    );
    await connection.execute(
      'INSERT INTO atenciones (reporte_id, brigadista_id, accion) VALUES (?, ?, ?)',
      [reportId, brigadistaId, action]
    );
    await connection.commit();
    return { report: await findById(reportId) };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function summaryBySector() {
  const [rows] = await pool.execute('SELECT * FROM v_resumen_sector ORDER BY pendientes DESC');
  return rows;
}

async function countsByState() {
  const [rows] = await pool.execute(
    `SELECT estado, COUNT(*) AS total FROM reportes GROUP BY estado`
  );
  return rows;
}

async function countsByType() {
  const [rows] = await pool.execute(
    `SELECT tipo, COUNT(*) AS total FROM reportes GROUP BY tipo ORDER BY total DESC`
  );
  return rows;
}

async function countsByTypeAndState() {
  const [rows] = await pool.execute(
    `SELECT tipo, estado, COUNT(*) AS total
     FROM reportes
     GROUP BY tipo, estado
     ORDER BY tipo, estado`
  );
  return rows;
}

async function countAttendedToday() {
  const [rows] = await pool.execute(
    `SELECT COUNT(DISTINCT r.id) AS total
     FROM reportes r
     WHERE r.estado = 'atendido'
       AND EXISTS (
         SELECT 1 FROM atenciones a
         WHERE a.reporte_id = r.id AND DATE(a.fecha_hora) = CURDATE()
       )`
  );
  return rows[0].total;
}

async function averageFirstAttentionByType() {
  const [rows] = await pool.execute('SELECT * FROM v_tiempo_promedio_atencion ORDER BY tipo');
  return rows;
}

module.exports = {
  create,
  list,
  findById,
  listAttentions,
  updateStateWithAttention,
  summaryBySector,
  countsByState,
  countsByType,
  countsByTypeAndState,
  countAttendedToday,
  averageFirstAttentionByType
};
