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

  if (err.name === 'SequelizeValidationError') {
    const details = err.errors.map((item) => item.message);
    return sendError(res, 400, 'Validasi data gagal.', details);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const details = err.errors.map((item) => `${item.path} sudah digunakan.`);
    return sendError(res, 409, 'Data duplikat terdeteksi.', details);
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return sendError(
      res,
      409,
      'Operasi ditolak karena data masih terhubung dengan data lain.',
      [err.parent?.detail || err.message]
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