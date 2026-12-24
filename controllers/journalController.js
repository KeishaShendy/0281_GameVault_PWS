const { Op } = require('sequelize');
const { Journal, Game, Genre, User } = require('../models');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { parsePositiveIntId } = require('../validations/userValidation');
const {
  VALID_PLAY_STATUSES,
  validateJournalPayload,
} = require('../validations/journalValidation');

const journalIncludes = [
  {
    model: Game,
    as: 'game',
    attributes: ['id', 'title', 'platform', 'release_year', 'developer'],
    include: [{ model: Genre, as: 'genre', attributes: ['id', 'name'] }],
  },
  {
    model: User,
    as: 'user',
    attributes: ['id', 'full_name', 'username', 'role'],
  },
];

const formatJournalResponse = (journalInstance) => {
  const plain = journalInstance.get({ plain: true });
  return {
    ...plain,
    play_hours: Number(plain.play_hours),
    game_title: plain.game ? plain.game.title : null,
    username: plain.user ? plain.user.username : null,
  };
};

const getAllJournals = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawStatus = req.query.status || req.query.play_status;
    const rawRating = req.query.rating;
    const rawGameId = req.query.game_id;
    const rawUserId = req.query.user_id;

    const where = {};

    // REQ-30: Gamer hanya boleh melihat jurnal miliknya sendiri
    if (req.user.role === 'GAMER') {
      where.user_id = req.user.id;
    } else if (rawUserId !== undefined && String(rawUserId).trim() !== '') {
      const parsedUserId = parsePositiveIntId(rawUserId);
      if (!parsedUserId) {
        return sendError(res, 400, 'Query user_id harus berupa bilangan bulat positif.');
      }
      where.user_id = parsedUserId;
    }

    if (rawStatus !== undefined && String(rawStatus).trim() !== '') {
      const normalizedStatus = String(rawStatus).trim().toUpperCase();
      if (!VALID_PLAY_STATUSES.includes(normalizedStatus)) {
        return sendError(
          res,
          400,
          `Query status harus salah satu dari: ${VALID_PLAY_STATUSES.join(', ')}.`
        );
      }
      where.play_status = normalizedStatus;
    }

    if (rawRating !== undefined && String(rawRating).trim() !== '') {
      const parsedRating = Number(rawRating);
      if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return sendError(res, 400, 'Query rating harus bilangan bulat 1 sampai 5.');
      }
      where.rating = parsedRating;
    }

    if (rawGameId !== undefined && String(rawGameId).trim() !== '') {
      const parsedGameId = parsePositiveIntId(rawGameId);
      if (!parsedGameId) {
        return sendError(res, 400, 'Query game_id harus berupa bilangan bulat positif.');
      }
      where.game_id = parsedGameId;
    }

    if (search) {
      where[Op.or] = [
        { entry_title: { [Op.iLike]: `%${search}%` } },
        { review_content: { [Op.iLike]: `%${search}%` } },
        { '$game.title$': { [Op.iLike]: `%${search}%` } },
      ];
    }

    const journals = await Journal.findAll({
      where,
      include: journalIncludes,
      order: [
        ['played_date', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    return sendSuccess(
      res,
      200,
      'Daftar jurnal bermain berhasil diambil.',
      journals.map(formatJournalResponse)
    );
  } catch (error) {
    return next(error);
  }
};

const getJournalById = async (req, res, next) => {
  try {
    const journalId = parsePositiveIntId(req.params.id);
    if (!journalId) {
      return sendError(res, 400, 'Parameter id jurnal harus berupa bilangan bulat positif.');
    }

    const journal = await Journal.findByPk(journalId, {
      include: journalIncludes,
    });

    if (!journal) {
      return sendError(res, 404, 'Entri jurnal tidak ditemukan.');
    }

    // REQ-34: Gamer dilarang membaca jurnal milik akun lain
    if (req.user.role === 'GAMER' && journal.user_id !== req.user.id) {
      return sendError(
        res,
        403,
        'Akses ditolak. Anda hanya dapat mengakses jurnal milik sendiri.'
      );
    }

    return sendSuccess(
      res,
      200,
      'Detail jurnal berhasil diambil.',
      formatJournalResponse(journal)
    );
  } catch (error) {
    return next(error);
  }
};

const createJournal = async (req, res, next) => {
  try {
    const validation = validateJournalPayload(req.body, {
      requireGameId: true,
    });
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembuatan jurnal gagal.',
        validation.errors
      );
    }

    const gameExists = await Game.findByPk(validation.data.game_id);
    if (!gameExists) {
      return sendError(
        res,
        400,
        `Game dengan id ${validation.data.game_id} tidak ditemukan di katalog.`
      );
    }

    // REQ-29: user_id ditetapkan paksa dari sub JWT (req.user.id)
    const created = await Journal.create({
      ...validation.data,
      user_id: req.user.id,
    });

    const journalWithDetail = await Journal.findByPk(created.id, {
      include: journalIncludes,
    });

    return sendSuccess(
      res,
      201,
      'Entri jurnal berhasil ditambahkan.',
      formatJournalResponse(journalWithDetail)
    );
  } catch (error) {
    return next(error);
  }
};

const updateJournal = async (req, res, next) => {
  try {
    const journalId = parsePositiveIntId(req.params.id);
    if (!journalId) {
      return sendError(res, 400, 'Parameter id jurnal harus berupa bilangan bulat positif.');
    }

    const journal = await Journal.findByPk(journalId);
    if (!journal) {
      return sendError(res, 404, 'Entri jurnal tidak ditemukan.');
    }

    if (journal.user_id !== req.user.id) {
      return sendError(
        res,
        403,
        'Akses ditolak. Anda hanya diperbolehkan menyunting jurnal milik sendiri.'
      );
    }

    const validation = validateJournalPayload(req.body, {
      requireGameId: false,
    });
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembaruan jurnal gagal.',
        validation.errors
      );
    }

    if (validation.data.game_id) {
      const gameExists = await Game.findByPk(validation.data.game_id);
      if (!gameExists) {
        return sendError(
          res,
          400,
          `Game dengan id ${validation.data.game_id} tidak ditemukan di katalog.`
        );
      }
    }

    await journal.update(validation.data);

    const updated = await Journal.findByPk(journalId, {
      include: journalIncludes,
    });

    return sendSuccess(
      res,
      200,
      'Entri jurnal berhasil diperbarui.',
      formatJournalResponse(updated)
    );
  } catch (error) {
    return next(error);
  }
};

const deleteJournal = async (req, res, next) => {
  try {
    const journalId = parsePositiveIntId(req.params.id);
    if (!journalId) {
      return sendError(res, 400, 'Parameter id jurnal harus berupa bilangan bulat positif.');
    }

    const journal = await Journal.findByPk(journalId);
    if (!journal) {
      return sendError(res, 404, 'Entri jurnal tidak ditemukan.');
    }

    // REQ-32 & REQ-34: Gamer hanya boleh hapus milik sendiri; Admin boleh moderasi
    if (req.user.role === 'GAMER' && journal.user_id !== req.user.id) {
      return sendError(
        res,
        403,
        'Akses ditolak. Anda hanya dapat menghapus jurnal milik sendiri.'
      );
    }

    await journal.destroy();
    return sendSuccess(res, 200, 'Entri jurnal berhasil dihapus.', null);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllJournals,
  getJournalById,
  createJournal,
  updateJournal,
  deleteJournal,
};