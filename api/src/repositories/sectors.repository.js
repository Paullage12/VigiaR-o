const pool = require('../config/database');

async function list() {
  const [rows] = await pool.execute(
    `SELECT id, nombre, distrito, rio, cota_m, latitud, longitud
     FROM sectores ORDER BY distrito, nombre`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT id, nombre, distrito, rio, cota_m, latitud, longitud
     FROM sectores WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

async function create(sector) {
  const [result] = await pool.execute(
    `INSERT INTO sectores (nombre, distrito, rio, cota_m, latitud, longitud)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      sector.nombre,
      sector.distrito,
      sector.rio,
      sector.cota_m,
      sector.latitud ?? null,
      sector.longitud ?? null
    ]
  );
  return findById(result.insertId);
}

async function update(id, changes) {
  const columns = {
    nombre: 'nombre',
    distrito: 'distrito',
    rio: 'rio',
    cota_m: 'cota_m',
    latitud: 'latitud',
    longitud: 'longitud'
  };
  const assignments = [];
  const values = [];
  for (const [key, value] of Object.entries(changes)) {
    assignments.push(`${columns[key]} = ?`);
    values.push(value);
  }
  values.push(id);
  await pool.execute(`UPDATE sectores SET ${assignments.join(', ')} WHERE id = ?`, values);
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM sectores WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { list, findById, create, update, remove };
