const { User } = require('../models');
const { verifyAccessToken } = require('../utils/tokenHelper');
const { sendError } = require('../utils/responseHelper');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(
        res,
        401,
        'Akses ditolak. Header Authorization Bearer token wajib disertakan.'
      );
    }

    const token = authHeader.split(' ')[1]?.trim();
    if (!token) {
      return sendError(res, 401, 'Token autentikasi tidak ditemukan.');
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      const msg =
        err.name === 'TokenExpiredError'
          ? 'Access token sudah kedaluwarsa. Silakan perbarui token.'
          : 'Access token tidak valid.';
      return sendError(res, 401, msg);
    }

    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return sendError(res, 401, 'Identitas pengguna pada token tidak valid.');
    }

    // REQ-6: Cek keberadaan akun & baca role terkini dari tabel users
    const currentUser = await User.findByPk(userId);
    if (!currentUser) {
      return sendError(res, 401, 'Akun tidak ditemukan atau sudah dihapus.');
    }

    req.user = currentUser.toSafeJSON();
    req.tokenPayload = decoded;
    return next();
  } catch (error) {
    return next(error);
  }
};

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Autentikasi diperlukan.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Akses ditolak. Fitur ini hanya diizinkan untuk peran: ${allowedRoles.join(', ')}.`
      );
    }

    return next();
  };
};

module.exports = {
  verifyToken,
  requireRole,
};