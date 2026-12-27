const express = require('express');
const cors = require('cors');
const { sequelize } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const errorHandler = require('../middlewares/errorHandler');

const authRoutes = require('../routes/authRoutes');
const userRoutes = require('../routes/userRoutes');
const genreRoutes = require('../routes/genreRoutes');
const gameRoutes = require('../routes/gameRoutes');
const journalRoutes = require('../routes/journalRoutes');
const recapRoutes = require('../routes/recapRoutes');
const { buildSwaggerSpec, renderSwaggerHtml } = require('../docs/swagger');
const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (req, res) => {
  return sendSuccess(res, 200, 'Selamat datang di GameVault REST API (PWS).', {
    service: 'GameVault API',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/api/health',
  });
});

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json(buildSwaggerSpec());
});

app.get(['/api-docs', '/api-docs/'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(renderSwaggerHtml());
});

app.get('/api/health', async (req, res) => {
  try {
    await sequelize.query('SELECT 1');
    return sendSuccess(res, 200, 'Server dan koneksi database Supabase aktif.', {
      status: 'UP',
      database: 'PostgreSQL (Supabase)',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return sendError(res, 500, 'Gagal terhubung ke database.', [error.message]);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/journals', journalRoutes);
app.use('/api/recaps', recapRoutes);

app.use((req, res) => {
  return sendError(
    res,
    404,
    `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
  );
});

app.use(errorHandler);

module.exports = app;