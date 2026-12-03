const pool = require('../config/database');

const publicFields = 'id, nombres, email, rol, activo, creado_en';

async function findByEmail(email) {
  const [rows] = await pool.execute(
    `SELECT id, nombres, email, password_hash, rol, activo
     FROM usuarios WHERE email = ? LIMIT 1`,
    [email]
  );
  return rows[0] || null;
}

async function findPublicById(id) {
  const [rows] = await pool.execute(
    `SELECT ${publicFields} FROM usuarios WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function createNeighbor({ nombres, email, passwordHash }) {
  const [result] = await pool.execute(
    `INSERT INTO usuarios (nombres, email, password_hash, rol)
     VALUES (?, ?, ?, 'vecino')`,
    [nombres, email, passwordHash]
  );
  return findPublicById(result.insertId);
}

async function list(filters) {
  const where = [];
  const params = [];
  if (filters.rol) {
    where.push('rol = ?');
    params.push(filters.rol);
  }
  if (filters.activo !== undefined) {
    where.push('activo = ?');
    params.push(filters.activo === 'true' ? 1 : 0);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `SELECT ${publicFields} FROM usuarios ${clause} ORDER BY id`,
    params
  );
  return rows;
}

async function update(id, changes) {
  const assignments = [];
  const values = [];
  if (changes.rol !== undefined) {
    assignments.push('rol = ?');
    values.push(changes.rol);
  }
  if (changes.activo !== undefined) {
    assignments.push('activo = ?');
    values.push(changes.activo ? 1 : 0);
  }
  values.push(id);
  await pool.execute(`UPDATE usuarios SET ${assignments.join(', ')} WHERE id = ?`, values);
  return findPublicById(id);
}

module.exports = { findByEmail, findPublicById, createNeighbor, list, update };
