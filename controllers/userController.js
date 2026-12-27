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
      relogin: reloginRequired,
      relogin_required: reloginRequired,
    });
  } catch (error) {
    return next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const where = {};
    if (search) {
      where[Op.or] = [
        { full_name: { [Op.iLike]: `%${search}%` } },
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password_hash'] },
      order: [['id', 'ASC']],
    });

    return sendSuccess(res, 200, 'Daftar pengguna berhasil diambil.', users);
  } catch (error) {
    return next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const userId = parsePositiveIntId(req.params.id);
    if (!userId) {
      return sendError(
        res,
        400,
        'Parameter id pengguna harus berupa bilangan bulat positif.'
      );
    }

    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      return sendError(res, 404, 'Pengguna tidak ditemukan.');
    }

    return sendSuccess(res, 200, 'Detail pengguna berhasil diambil.', user);
  } catch (error) {
    return next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const validation = validateCreateUser(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi penambahan pengguna gagal.',
        validation.errors
      );
    }

    const { full_name, username, email, password, role } = validation.data;

    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: email } },
          { username: { [Op.iLike]: username } },
        ],
      },
    });

    if (existing) {
      return sendError(res, 409, 'Username atau email sudah digunakan.');
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await User.create({
      full_name,
      username,
      email,
      password_hash,
      role,
    });

    return sendSuccess(
      res,
      201,
      'Pengguna baru berhasil ditambahkan.',
      newUser.toSafeJSON()
    );
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = parsePositiveIntId(req.params.id);
    if (!userId) {
      return sendError(
        res,
        400,
        'Parameter id pengguna harus berupa bilangan bulat positif.'
      );
    }

    const validation = validateUpdateUserByAdmin(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembaruan pengguna gagal.',
        validation.errors
      );
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return sendError(res, 404, 'Pengguna tidak ditemukan.');
    }

    const { full_name, username, email, role, password } = validation.data;

    const duplicate = await User.findOne({
      where: {
        id: { [Op.ne]: userId },
        [Op.or]: [
          { email: { [Op.iLike]: email } },
          { username: { [Op.iLike]: username } },
        ],
      },
    });

    if (duplicate) {
      return sendError(
        res,
        409,
        'Username atau email sudah digunakan oleh pengguna lain.'
      );
    }

    const isRoleChanged = user.role !== role;
    const isPasswordChanged = Boolean(password);

    user.full_name = full_name;
    user.username = username;
    user.email = email;
    user.role = role;

    if (isPasswordChanged) {
      user.password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    }

    await user.save();

    // REQ-12: Ubah sandi atau role wajib mencabut seluruh sesi aktif user tersebut
    if (isRoleChanged || isPasswordChanged) {
      await revokeAllUserSessions(user.id);
    }

    return sendSuccess(
      res,
      200,
      'Data pengguna berhasil diperbarui.',
      user.toSafeJSON()
    );
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const userId = parsePositiveIntId(req.params.id);
    if (!userId) {
      return sendError(
        res,
        400,
        'Parameter id pengguna harus berupa bilangan bulat positif.'
      );
    }

    // REQ-16: Admin dilarang menghapus akun miliknya sendiri
    if (userId === req.user.id) {
      return sendError(
        res,
        403,
        'Akses ditolak. Admin tidak diperbolehkan menghapus akun miliknya sendiri.'
      );
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return sendError(res, 404, 'Pengguna tidak ditemukan.');
    }

    await user.destroy();

    return sendSuccess(
      res,
      200,
      'Pengguna beserta seluruh jurnal dan sesinya berhasil dihapus (CASCADE).',
      null
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};