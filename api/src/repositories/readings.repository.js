const pool = require('../config/database');

async function list(filters) {
  const where = [];
  const params = [];
  if (filters.rio) {
    where.push('l.rio = ?');
    params.push(filters.rio);
  }
  if (filters.desde) {
    where.push('l.fecha_hora >= ?');
    params.push(filters.desde);
  }
  if (filters.hasta) {
    where.push(
      filters.hasta.length === 10
        ? 'l.fecha_hora < DATE_ADD(?, INTERVAL 1 DAY)'
        : 'l.fecha_hora <= ?'
    );
    params.push(filters.hasta);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `SELECT l.id, l.rio, l.nivel_m, l.fecha_hora, l.registrado_por,
            u.nombres AS registrado_por_nombre
     FROM lecturas_nivel l
     JOIN usuarios u ON u.id = l.registrado_por
     ${clause}
     ORDER BY l.fecha_hora DESC`,
    params
  );
  return rows;
}

async function createWithAlerts({ rio, nivel_m, registrado_por }, classifyDifference) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [sectors] = await connection.execute(
      'SELECT id, cota_m FROM sectores WHERE rio = ? ORDER BY id FOR UPDATE',
      [rio]
    );
    const [readingResult] = await connection.execute(
      'INSERT INTO lecturas_nivel (rio, nivel_m, registrado_por) VALUES (?, ?, ?)',
      [rio, nivel_m, registrado_por]
    );

    await connection.execute(
      `UPDATE alertas a
       JOIN sectores s ON s.id = a.sector_id
       SET a.activa = 0
       WHERE s.rio = ? AND a.activa = 1`,
      [rio]
    );

    for (const sector of sectors) {
      const level = classifyDifference(Number(nivel_m) - Number(sector.cota_m));
      if (!level) continue;
      await connection.execute(
        'INSERT INTO alertas (sector_id, lectura_id, nivel, activa) VALUES (?, ?, ?, 1)',
        [sector.id, readingResult.insertId, level]
      );
    }

    await connection.commit();
    return {
      id: readingResult.insertId,
      rio,
      nivel_m,
      registrado_por,
      alertas_generadas: sectors.filter(
        (sector) => classifyDifference(Number(nivel_m) - Number(sector.cota_m))
      ).length
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { list, createWithAlerts };
