const { Op } = require('sequelize');
const { Genre, Game } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { parsePositiveIntId } = require('../validations/userValidation');
const { validateGenrePayload } = require('../validations/genreValidation');

const getAllGenres = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const genres = await Genre.findAll({
      where,
      order: [['id', 'ASC']],
    });

    return sendSuccess(res, 200, 'Daftar genre berhasil diambil.', genres);
  } catch (error) {
    return next(error);
  }
};

const getGenreById = async (req, res, next) => {
  try {
    const genreId = parsePositiveIntId(req.params.id);
    if (!genreId) {
      return sendError(res, 400, 'Parameter id genre harus berupa bilangan bulat positif.');
    }

    const genre = await Genre.findByPk(genreId);
    if (!genre) {
      return sendError(res, 404, 'Genre tidak ditemukan.');
    }

    return sendSuccess(res, 200, 'Detail genre berhasil diambil.', genre);
  } catch (error) {
    return next(error);
  }
};

const createGenre = async (req, res, next) => {
  try {
    const validation = validateGenrePayload(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi genre gagal.', validation.errors);
    }

    const { name, description } = validation.data;

    const existing = await Genre.findOne({
      where: { name: { [Op.iLike]: name } },
    });
    if (existing) {
      return sendError(res, 409, `Genre '${name}' sudah terdaftar.`);
    }

    const newGenre = await Genre.create({ name, description });
    return sendSuccess(res, 201, 'Genre baru berhasil ditambahkan.', newGenre);
  } catch (error) {
    return next(error);
  }
};

const updateGenre = async (req, res, next) => {
  try {
    const genreId = parsePositiveIntId(req.params.id);
    if (!genreId) {
      return sendError(res, 400, 'Parameter id genre harus berupa bilangan bulat positif.');
    }

    const validation = validateGenrePayload(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi pembaruan genre gagal.', validation.errors);
    }

    const genre = await Genre.findByPk(genreId);
    if (!genre) {
      return sendError(res, 404, 'Genre tidak ditemukan.');
    }

    const { name, description } = validation.data;

    const duplicate = await Genre.findOne({
      where: {
        name: { [Op.iLike]: name },
        id: { [Op.ne]: genreId },
      },
    });
    if (duplicate) {
      return sendError(res, 409, `Nama genre '${name}' sudah digunakan.`);
    }

    genre.name = name;
    genre.description = description;
    await genre.save();

    return sendSuccess(res, 200, 'Data genre berhasil diperbarui.', genre);
  } catch (error) {
    return next(error);
  }
};

const deleteGenre = async (req, res, next) => {
  try {
    const genreId = parsePositiveIntId(req.params.id);
    if (!genreId) {
      return sendError(res, 400, 'Parameter id genre harus berupa bilangan bulat positif.');
    }

    const genre = await Genre.findByPk(genreId);
    if (!genre) {
      return sendError(res, 404, 'Genre tidak ditemukan.');
    }

    // REQ-21: Tolak 409 Conflict jika genre masih dirujuk tabel games (ON DELETE RESTRICT)
    const referencedGamesCount = await Game.count({
      where: { genre_id: genreId },
    });
    if (referencedGamesCount > 0) {
      return sendError(
        res,
        409,
        `Genre tidak dapat dihapus karena masih digunakan oleh ${referencedGamesCount} data game.`
      );
    }

    await genre.destroy();
    return sendSuccess(res, 200, 'Genre berhasil dihapus.', null);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllGenres,
  getGenreById,
  createGenre,
  updateGenre,
  deleteGenre,
};