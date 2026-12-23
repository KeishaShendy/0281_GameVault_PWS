const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { User, UserSession } = require('../models');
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

module.exports = {
  register,
  login,
};