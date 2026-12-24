const { sendError } = require('../utils/responseHelper');

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Format JSON pada request body tidak valid.', [
      err.message,
    ]);
  }

  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'Ukuran request body melebihi batas yang diizinkan.');
  }

  if (err.name === 'SequelizeValidationError') {
    const details = err.errors.map((item) => item.message);
    return sendError(res, 400, 'Validasi data gagal.', details);
  }

  if (err.name === 'SequelizeUniqueConstraintError' || err.parent?.code === '23505') {
    const details = err.errors
      ? err.errors.map((item) => `${item.path} sudah digunakan.`)
      : ['Data unik sudah terdaftar.'];
    return sendError(res, 409, 'Data duplikat terdeteksi.', details);
  }

  if (
    err.name === 'SequelizeForeignKeyConstraintError' ||
    err.parent?.code === '23503'
  ) {
    return sendError(
      res,
      409,
      'Operasi ditolak karena data masih terhubung dengan data lain.',
      [err.parent?.detail || err.message]
    );
  }

  if (
    err.name === 'SequelizeDatabaseError' &&
    ['22P02', '22003', '22007'].includes(err.parent?.code)
  ) {
    return sendError(
      res,
      400,
      'Format parameter atau nilai input tidak sesuai tipe data database.'
    );
  }

  if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeConnectionRefusedError') {
    return sendError(
      res,
      503,
      'Layanan database sedang tidak dapat dijangkau. Coba beberapa saat lagi.'
    );
  }

  console.error('[ERROR]', err);
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'Terjadi kesalahan internal pada server.'
      : err.message;

  return sendError(res, statusCode, message);
};

module.exports = errorHandler;