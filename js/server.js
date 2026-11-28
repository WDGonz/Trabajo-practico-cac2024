require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const { createUser, findUserByUsername, verifyPassword } = require('../models/user');

const app = express();
const port = Number(process.env.PORT) || 3000;
const jwtSecret = process.env.JWT_SECRET || 'secreto_portatilpro';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME || 'miBaseDeDatos'
};

// Catálogo oficial de precios en ARS para validar totales en el servidor
const PRODUCT_PRICES = {
  'Notebook Gamer ASUS TUF Gaming F15': 1250000,
  'Notebook Msi Modern': 980000,
  'Notebook Gamer Bangho': 1150000,
  'Notebook Asus X515EA': 720000,
  'Notebook Samsung Galaxy Np750 Book3': 1350000,
  'Notebook Gigabyte G5': 1490000,
  'Notebook Hp 255 G9': 690000,
  'Notebook Lenovo Lenovo V15': 850000,
  'Apple Macbook Pro A1990': 1680000
};

const VALID_PAYMENT_METHODS = new Set([
  'Tarjeta de crédito',
  'Transferencia bancaria',
  'Pago contra entrega'
]);

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

let pool = null;

/**
 * Inicializa la base de datos y crea las tablas requeridas si no existen.
 */
async function initDatabase() {
  const bootstrapConn = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password
  });

  await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
  await bootstrapConn.end();

  pool = mysql.createPool({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: 10
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      nombre VARCHAR(120) NOT NULL,
      apellido VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL,
      celular VARCHAR(60) NOT NULL,
      producto VARCHAR(255) NOT NULL,
      cantidad INT NOT NULL,
      otroProducto VARCHAR(255) NULL,
      otraCantidad INT DEFAULT 0,
      metodoPago VARCHAR(100) NOT NULL,
      total DECIMAL(12, 2) NOT NULL,
      direccion TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log(`Conectado a MySQL (${dbConfig.database}) con tablas listas.`);
}

function requireDb(req, res, next) {
  if (!pool) {
    return res.status(503).json({
      error: 'Base de datos no disponible. Verificá la configuración de MySQL en .env.'
    });
  }
  next();
}

function protect(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No autorizado, debés iniciar sesión.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'No autorizado, token vacío.' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Sesión expirada o token inválido. Volvé a ingresar.' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, databaseConnected: Boolean(pool) });
});

app.get('/api/productos', (req, res) => {
  res.json(PRODUCT_PRICES);
});

app.post('/register', requireDb, async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (username.length < 3 || password.length < 4) {
      return res.status(400).json({
        error: 'El usuario debe tener al menos 3 caracteres y la contraseña al menos 4.'
      });
    }

    const existing = await findUserByUsername(pool, username);
    if (existing) {
      return res.status(409).json({ error: 'El nombre de usuario ya está registrado.' });
    }

    const user = await createUser(pool, username, password);
    const token = jwt.sign({ id: user.id, username: user.username }, jwtSecret, {
      expiresIn: '2h'
    });

    return res.status(201).json({
      message: 'Usuario registrado exitosamente.',
      token,
      username: user.username
    });
  } catch (error) {
    console.error('Error en /register:', error);
    return res.status(500).json({ error: 'Error al registrar usuario.' });
  }
});

app.post('/login', requireDb, async (req, res) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (!username || !password) {
      return res.status(400).json({ error: 'Completá usuario y contraseña.' });
    }

    const user = await findUserByUsername(pool, username);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const isMatch = await verifyPassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, jwtSecret, {
      expiresIn: '2h'
    });

    return res.json({ token, username: user.username });
  } catch (error) {
    console.error('Error en /login:', error);
    return res.status(500).json({ error: 'Error al autenticar usuario.' });
  }
});

app.post('/enviar', requireDb, protect, async (req, res) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const apellido = String(req.body.apellido || '').trim();
    const email = String(req.body.email || '').trim();
    const celular = String(req.body.celular || '').trim();
    const producto = String(req.body.producto || '').trim();
    const cantidad = Number.parseInt(req.body.cantidad, 10);
    const otroProductoRaw = String(req.body['otro-producto'] || req.body.otroProducto || '').trim();
    const otroProducto = otroProductoRaw && otroProductoRaw !== 'Ninguno' ? otroProductoRaw : null;
    const otraCantidadRaw = Number.parseInt(req.body['otra-cantidad'] ?? req.body.otraCantidad ?? 0, 10);
    const otraCantidad = otroProducto ? (Number.isNaN(otraCantidadRaw) ? 0 : otraCantidadRaw) : 0;
    const metodoPago = String(req.body.metodoPago || '').trim();
    const direccion = String(req.body.direccion || '').trim();

    if (!nombre || !apellido || !email || !celular || !direccion) {
      return res.status(400).json({ error: 'Completá todos tus datos personales y la dirección de envío.' });
    }

    if (!PRODUCT_PRICES[producto]) {
      return res.status(400).json({ error: 'Seleccioná un producto válido.' });
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return res.status(400).json({ error: 'La cantidad del producto principal debe ser al menos 1.' });
    }

    if (otroProducto) {
      if (!PRODUCT_PRICES[otroProducto]) {
        return res.status(400).json({ error: 'El segundo producto seleccionado no es válido.' });
      }
      if (!Number.isInteger(otraCantidad) || otraCantidad < 1) {
        return res.status(400).json({ error: 'Indicá una cantidad válida para el segundo producto.' });
      }
    }

    if (!VALID_PAYMENT_METHODS.has(metodoPago)) {
      return res.status(400).json({ error: 'Seleccioná un método de pago válido.' });
    }

    let total = PRODUCT_PRICES[producto] * cantidad;
    if (otroProducto) {
      total += PRODUCT_PRICES[otroProducto] * otraCantidad;
    }

    const [result] = await pool.query(
      `INSERT INTO orders
        (user_id, nombre, apellido, email, celular, producto, cantidad, otroProducto, otraCantidad, metodoPago, total, direccion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        nombre,
        apellido,
        email,
        celular,
        producto,
        cantidad,
        otroProducto,
        otraCantidad,
        metodoPago,
        total,
        direccion
      ]
    );

    return res.status(201).json({
      message: 'Pedido guardado exitosamente.',
      orderId: result.insertId,
      total
    });
  } catch (error) {
    console.error('Error en /enviar:', error);
    return res.status(500).json({ error: 'Error al guardar el pedido.' });
  }
});

app.get('/orders', requireDb, protect, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, producto, cantidad, otroProducto, otraCantidad, metodoPago, total, direccion, created_at FROM orders WHERE user_id = ? ORDER BY id DESC',
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Error en /orders:', error);
    return res.status(500).json({ error: 'Error al obtener pedidos.' });
  }
});

if (require.main === module) {
  initDatabase()
    .catch((err) => {
      console.error('Error al inicializar MySQL:', err.message);
    })
    .finally(() => {
      app.listen(port, () => {
        console.log(`Servidor escuchando en http://localhost:${port}`);
      });
    });
}

module.exports = { app, initDatabase, PRODUCT_PRICES };
