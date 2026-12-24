const express = require('express');
const cors = require('cors');
const { sequelize } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const errorHandler = require('../middlewares/errorHandler');
const authRoutes = require('../routes/authRoutes');
const userRoutes = require('../routes/userRoutes');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  return sendSuccess(res, 200, 'Selamat datang di GameVault REST API (PWS).', {
    service: 'GameVault API',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/api/health',
  });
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

app.use((req, res) => {
  return sendError(
    res,
    404,
    `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`
  );
});

app.use(errorHandler);

module.exports = app;