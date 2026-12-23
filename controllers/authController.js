const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { sequelize, User, UserSession } = require('../models');
const {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry,
} = require('../utils/tokenHelper');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const {
  validateRegister,
  validateLogin,
  validateRefreshTokenBody,
} = require('../validations/authValidation');

const SALT_ROUNDS = 10;

const register = async (req, res, next) => {
  try {
    const validation = validateRegister(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi registrasi gagal.', validation.errors);
    }

    const { full_name, username, email, password } = validation.data;

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: email } },
          { username: { [Op.iLike]: username } },
        ],
      },
    });

    if (existingUser) {
      return sendError(
        res,
        409,
        'Username atau email sudah terdaftar. Gunakan kredensial lain.'
      );
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await User.create({
      full_name,
      username,
      email,
      password_hash,
      role: 'GAMER',
    });

    return sendSuccess(
      res,
      201,
      'Registrasi akun Gamer berhasil.',
      newUser.toSafeJSON()
    );
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const validation = validateLogin(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi login gagal.', validation.errors);
    }

    const { identifier, password } = validation.data;

    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: identifier } },
          { username: { [Op.iLike]: identifier } },
        ],
      },
    });

    if (!user) {
      return sendError(res, 401, 'Kredensial login tidak valid.');
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordMatch) {
      return sendError(res, 401, 'Kredensial login tidak valid.');
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);

    await UserSession.create({
      user_id: user.id,
      session_family_id: crypto.randomUUID(),
      refresh_token_hash: refreshTokenHash,
      refresh_expires_at: getRefreshTokenExpiry(),
    });

    return sendSuccess(res, 200, 'Login berhasil.', {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
};

const refresh = async (req, res, next) => {
  const validation = validateRefreshTokenBody(req.body);
  if (!validation.isValid) {
    return sendError(res, 400, 'Validasi refresh token gagal.', validation.errors);
  }

  const tokenHash = hashRefreshToken(validation.data.refresh_token);
  const now = new Date();
  const transaction = await sequelize.transaction();

  try {
    const [affectedCount] = await UserSession.update(
      { used_at: now },
      {
        where: {
          refresh_token_hash: tokenHash,
          used_at: null,
          revoked_at: null,
          refresh_expires_at: { [Op.gt]: now },
        },
        transaction,
      }
    );

    if (affectedCount !== 1) {
      const existingSession = await UserSession.findOne({
        where: { refresh_token_hash: tokenHash },
        transaction,
      });

      if (existingSession) {
        await UserSession.update(
          { revoked_at: now },
          {
            where: {
              session_family_id: existingSession.session_family_id,
              revoked_at: null,
            },
            transaction,
          }
        );
      }

      await transaction.commit();
      return sendError(
        res,
        401,
        'Refresh token tidak valid, kedaluwarsa, atau terdeteksi dipakai ulang. Silakan login kembali.'
      );
    }

    const usedSession = await UserSession.findOne({
      where: { refresh_token_hash: tokenHash },
      transaction,
    });

    const currentUser = await User.findByPk(usedSession.user_id, { transaction });
    if (!currentUser) {
      await UserSession.update(
        { revoked_at: now },
        {
          where: {
            session_family_id: usedSession.session_family_id,
            revoked_at: null,
          },
          transaction,
        }
      );
      await transaction.commit();
      return sendError(res, 401, 'Akun pengguna tidak lagi tersedia.');
    }

    const newAccessToken = generateAccessToken(currentUser);
    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

    await UserSession.create(
      {
        user_id: currentUser.id,
        session_family_id: usedSession.session_family_id,
        refresh_token_hash: newRefreshTokenHash,
        refresh_expires_at: getRefreshTokenExpiry(),
      },
      { transaction }
    );

    await transaction.commit();

    return sendSuccess(res, 200, 'Token berhasil diperbarui.', {
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
      user: currentUser.toSafeJSON(),
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }
    return next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const validation = validateRefreshTokenBody(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi logout gagal.', validation.errors);
    }

    const tokenHash = hashRefreshToken(validation.data.refresh_token);
    const session = await UserSession.findOne({
      where: { refresh_token_hash: tokenHash },
    });

    if (!session) {
      return sendError(res, 401, 'Refresh token tidak valid atau tidak ditemukan.');
    }

    if (session.user_id !== req.user.id) {
      return sendError(
        res,
        403,
        'Akses ditolak. Sesi refresh token bukan milik akun ini.'
      );
    }

    if (!session.revoked_at) {
      session.revoked_at = new Date();
      await session.save();
    }

    return sendSuccess(res, 200, 'Logout berhasil dan sesi telah dicabut.', null);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
};