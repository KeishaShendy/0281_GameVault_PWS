const { Op } = require('sequelize');
const { Game, Genre, Journal } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { parsePositiveIntId } = require('../validations/userValidation');
const { validateGamePayload } = require('../validations/gameValidation');

const formatGameResponse = (gameInstance) => {
  const plain = gameInstance.get({ plain: true });
  return {
    ...plain,
    genre_name: plain.genre ? plain.genre.name : null,
  };
};

const getAllGames = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawGenreId = req.query.genre_id;

    const where = {};

    if (rawGenreId !== undefined && String(rawGenreId).trim() !== '') {
      const parsedGenreId = parsePositiveIntId(rawGenreId);
      if (!parsedGenreId) {
        return sendError(
          res,
          400,
          'Parameter query genre_id harus berupa bilangan bulat positif.'
        );
      }
      where.genre_id = parsedGenreId;
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { platform: { [Op.iLike]: `%${search}%` } },
        { developer: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const games = await Game.findAll({
      where,
      include: [
        {
          model: Genre,
          as: 'genre',
          attributes: ['id', 'name'],
        },
      ],
      order: [['id', 'ASC']],
    });

    return sendSuccess(
      res,
      200,
      'Daftar katalog game berhasil diambil.',
      games.map(formatGameResponse)
    );
  } catch (error) {
    return next(error);
  }
};

const getGameById = async (req, res, next) => {
  try {
    const gameId = parsePositiveIntId(req.params.id);
    if (!gameId) {
      return sendError(res, 400, 'Parameter id game harus berupa bilangan bulat positif.');
    }

    const game = await Game.findByPk(gameId, {
      include: [
        {
          model: Genre,
          as: 'genre',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });

    if (!game) {
      return sendError(res, 404, 'Judul game tidak ditemukan.');
    }

    return sendSuccess(
      res,
      200,
      'Detail katalog game berhasil diambil.',
      formatGameResponse(game)
    );
  } catch (error) {
    return next(error);
  }
};

const createGame = async (req, res, next) => {
  try {
    const validation = validateGamePayload(req.body);
    if (!validation.isValid) {
      return sendError(res, 400, 'Validasi data game gagal.', validation.errors);
    }

    const { genre_id, title, platform, release_year, developer, synopsis } =
      validation.data;

    const genreExists = await Genre.findByPk(genre_id);
    if (!genreExists) {
      return sendError(res, 400, `Genre dengan id ${genre_id} tidak ditemukan.`);
    }

    const duplicate = await Game.findOne({
      where: {
        title: { [Op.iLike]: title },
        platform: { [Op.iLike]: platform },
      },
    });
    if (duplicate) {
      return sendError(
        res,
        409,
        `Game '${title}' untuk platform '${platform}' sudah terdaftar.`
      );
    }

    const created = await Game.create({
      genre_id,
      title,
      platform,
      release_year,
      developer,
      synopsis,
    });

    const gameWithGenre = await Game.findByPk(created.id, {
      include: [{ model: Genre, as: 'genre', attributes: ['id', 'name'] }],
    });

    return sendSuccess(
      res,
      201,
      'Judul game baru berhasil ditambahkan.',
      formatGameResponse(gameWithGenre)
    );
  } catch (error) {
    return next(error);
  }
};

const updateGame = async (req, res, next) => {
  try {
    const gameId = parsePositiveIntId(req.params.id);
    if (!gameId) {
      return sendError(res, 400, 'Parameter id game harus berupa bilangan bulat positif.');
    }

    const validation = validateGamePayload(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembaruan game gagal.',
        validation.errors
      );
    }

    const game = await Game.findByPk(gameId);
    if (!game) {
      return sendError(res, 404, 'Judul game tidak ditemukan.');
    }

    const { genre_id, title, platform, release_year, developer, synopsis } =
      validation.data;

    const genreExists = await Genre.findByPk(genre_id);
    if (!genreExists) {
      return sendError(res, 400, `Genre dengan id ${genre_id} tidak ditemukan.`);
    }

    const duplicate = await Game.findOne({
      where: {
        id: { [Op.ne]: gameId },
        title: { [Op.iLike]: title },
        platform: { [Op.iLike]: platform },
      },
    });
    if (duplicate) {
      return sendError(
        res,
        409,
        `Game '${title}' untuk platform '${platform}' sudah terdaftar.`
      );
    }

    await game.update({
      genre_id,
      title,
      platform,
      release_year,
      developer,
      synopsis,
    });

    const updated = await Game.findByPk(gameId, {
      include: [{ model: Genre, as: 'genre', attributes: ['id', 'name'] }],
    });

    return sendSuccess(
      res,
      200,
      'Data judul game berhasil diperbarui.',
      formatGameResponse(updated)
    );
  } catch (error) {
    return next(error);
  }
};

const deleteGame = async (req, res, next) => {
  try {
    const gameId = parsePositiveIntId(req.params.id);
    if (!gameId) {
      return sendError(res, 400, 'Parameter id game harus berupa bilangan bulat positif.');
    }

    const game = await Game.findByPk(gameId);
    if (!game) {
      return sendError(res, 404, 'Judul game tidak ditemukan.');
    }

    // REQ-26: Tolak 409 Conflict jika game masih dirujuk tabel journals (ON DELETE RESTRICT)
    const referencedJournalsCount = await Journal.count({
      where: { game_id: gameId },
    });
    if (referencedJournalsCount > 0) {
      return sendError(
        res,
        409,
        `Judul game tidak dapat dihapus karena masih diulas pada ${referencedJournalsCount} jurnal.`
      );
    }

    await game.destroy();
    return sendSuccess(res, 200, 'Judul game berhasil dihapus.', null);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
};