const bcrypt = require('bcryptjs');

/**
 * Crea un usuario nuevo en MySQL con contraseña hasheada.
 */
async function createUser(pool, username, password) {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const [result] = await pool.query(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashedPassword]
  );
  return { id: result.insertId, username };
}

/**
 * Busca un usuario por su nombre de usuario.
 */
async function findUserByUsername(pool, username) {
  const [rows] = await pool.query(
    'SELECT id, username, password FROM users WHERE username = ?',
    [username]
  );
  return rows[0] || null;
}

/**
 * Compara una contraseña en texto plano contra el hash almacenado.
 */
async function verifyPassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = {
  createUser,
  findUserByUsername,
  verifyPassword
};
