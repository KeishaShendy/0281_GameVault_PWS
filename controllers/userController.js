const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { User, UserSession } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const {
  parsePositiveIntId,
  validateUpdateProfile,
  validateCreateUser,
  validateUpdateUserByAdmin,
} = require('../validations/userValidation');

const SALT_ROUNDS = 10;

const revokeAllUserSessions = async (userId) => {
  await UserSession.update(
    { revoked_at: new Date() },
    { where: { user_id: userId, revoked_at: null } }
  );
};

const getMyProfile = async (req, res, next) => {
  try {
    return sendSuccess(
      res,
      200,
      'Profil pengguna berhasil diambil.',
      req.user
    );
  } catch (error) {
    return next(error);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    // REQ-15: Tolak 403 jika mencoba mengubah role melalui /me
    if (req.body.role !== undefined) {
      return sendError(
        res,
        403,
        'Akses ditolak. Perubahan peran (role) tidak diizinkan melalui endpoint profil.'
      );
    }

    const validation = validateUpdateProfile(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembaruan profil gagal.',
        validation.errors
      );
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return sendError(res, 404, 'Akun pengguna tidak ditemukan.');
    }

    const { full_name, username, password } = validation.data;

    if (username && username.toLowerCase() !== user.username.toLowerCase()) {
      const existing = await User.findOne({
        where: {
          username: { [Op.iLike]: username },
          id: { [Op.ne]: user.id },
        },
      });
      if (existing) {
        return sendError(res, 409, 'Username sudah digunakan oleh akun lain.');
      }
      user.username = username;
    }

    if (full_name) {
      user.full_name = full_name;
    }

    let reloginRequired = false;
    if (password) {
      user.password_hash = await bcrypt.hash(password, SALT_ROUNDS);
      reloginRequired = true;
    }

    await user.save();

    // REQ-12: Ubah sandi wajib mencabut seluruh sesi aktif
    if (reloginRequired) {
      await revokeAllUserSessions(user.id);
    }

    return sendSuccess(res, 200, 'Profil berhasil diperbarui.', {
      ...user.toSafeJSON(),
      relogin_required: reloginRequired,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
};