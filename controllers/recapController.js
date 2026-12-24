const { Journal, Game, Genre } = require('../models');
const {
  getSupabaseClient,
  getRecapBucket,
} = require('../config/supabaseStorage');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const {
  sanitizeAndValidateFileName,
  validateCreateRecap,
  validateUpdateRecap,
} = require('../validations/recapValidation');

const getUserFolder = (userId) => `journals_user_${userId}`;

const listUserRecapFiles = async (userId) => {
  const supabase = getSupabaseClient();
  const bucket = getRecapBucket();
  const folder = getUserFolder(userId);

  const { data, error } = await supabase.storage.from(bucket).list(folder, {
    limit: 100,
    sortBy: { column: 'updated_at', order: 'desc' },
  });

  if (error) {
    const err = new Error(`Gagal membaca arsip berkas di storage: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }

  return (data || []).filter(
    (item) => item.name && item.name.toLowerCase().endsWith('.txt')
  );
};

const buildRecapTextContent = (user, journals) => {
  const header = [
    '========================================',
    '        GAMEVAULT JOURNAL RECAP         ',
    '========================================',
    `Pemilik   : ${user.full_name} (@${user.username})`,
    `Diekspor  : ${new Date().toISOString()}`,
    `Total     : ${journals.length} entri jurnal`,
    '========================================',
    '',
  ];

  const entries = journals.map((item, idx) => {
    const gameTitle = item.game ? item.game.title : '-';
    const platform = item.game ? item.game.platform : '-';
    const genreName =
      item.game && item.game.genre ? item.game.genre.name : '-';

    return [
      `${idx + 1}. ${item.entry_title}`,
      `   Game       : ${gameTitle} (${platform} | ${genreName})`,
      `   Status     : ${item.play_status}`,
      `   Rating     : ${item.rating}/5`,
      `   Durasi     : ${Number(item.play_hours)} jam`,
      `   Tanggal    : ${item.played_date}`,
      `   Ulasan     : ${item.review_content}`,
      '----------------------------------------',
    ].join('\n');
  });

  return [...header, ...entries].join('\n');
};

const createRecap = async (req, res, next) => {
  try {
    const validation = validateCreateRecap(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi nama berkas rekap gagal.',
        validation.errors
      );
    }

    const { file_name } = validation.data;

    // REQ-40: Cegah ekspor bila daftar jurnal Gamer kosong
    const journals = await Journal.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: Game,
          as: 'game',
          attributes: ['id', 'title', 'platform'],
          include: [{ model: Genre, as: 'genre', attributes: ['id', 'name'] }],
        },
      ],
      order: [
        ['played_date', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    if (journals.length === 0) {
      return sendError(
        res,
        400,
        'Belum ada entri jurnal untuk diekspor menjadi berkas rekap.'
      );
    }

    // REQ-35: Tolak bila nama berkas sudah ada di folder akun ini
    const existingFiles = await listUserRecapFiles(req.user.id);
    const isDuplicate = existingFiles.some(
      (f) => f.name.toLowerCase() === file_name.toLowerCase()
    );
    if (isDuplicate) {
      return sendError(
        res,
        409,
        `Berkas '${file_name}' sudah ada di arsip Anda. Gunakan nama lain.`
      );
    }

    const textContent = buildRecapTextContent(req.user, journals);
    const buffer = Buffer.from(textContent, 'utf-8');
    const filePath = `${getUserFolder(req.user.id)}/${file_name}`;

    const supabase = getSupabaseClient();
    const bucket = getRecapBucket();

    const { error } = await supabase.storage.from(bucket).upload(filePath, buffer, {
      contentType: 'text/plain; charset=utf-8',
      upsert: false,
    });

    if (error) {
      return sendError(res, 500, 'Gagal menyimpan berkas rekap ke storage.', [
        error.message,
      ]);
    }

    return sendSuccess(
      res,
      201,
      'Rekap jurnal berhasil diekspor ke berkas .txt.',
      {
        file_name,
        folder: getUserFolder(req.user.id),
        total_journals: journals.length,
        size_bytes: buffer.byteLength,
        content: textContent,
      }
    );
  } catch (error) {
    return next(error);
  }
};

const getAllRecaps = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const files = await listUserRecapFiles(req.user.id);

    // REQ-39: Pencarian nama berkas secara case-insensitive
    const filtered = search
      ? files.filter((f) => f.name.toLowerCase().includes(search))
      : files;

    const result = filtered.map((f) => ({
      file_name: f.name,
      size_bytes: f.metadata?.size ?? null,
      created_at: f.created_at || null,
      updated_at: f.updated_at || null,
    }));

    return sendSuccess(
      res,
      200,
      'Daftar berkas rekap jurnal berhasil diambil.',
      result
    );
  } catch (error) {
    return next(error);
  }
};

const getRecapByName = async (req, res, next) => {
  try {
    const check = sanitizeAndValidateFileName(req.params.filename);
    if (!check.isValid) {
      return sendError(res, 400, check.error);
    }

    const existingFiles = await listUserRecapFiles(req.user.id);
    const matched = existingFiles.find(
      (f) => f.name.toLowerCase() === check.fileName.toLowerCase()
    );

    if (!matched) {
      return sendError(
        res,
        404,
        `Berkas rekap '${check.fileName}' tidak ditemukan.`
      );
    }

    const supabase = getSupabaseClient();
    const bucket = getRecapBucket();
    const filePath = `${getUserFolder(req.user.id)}/${matched.name}`;

    const { data, error } = await supabase.storage.from(bucket).download(filePath);
    if (error || !data) {
      return sendError(res, 500, 'Gagal membaca isi berkas rekap.', [
        error?.message || 'File tidak dapat diunduh.',
      ]);
    }

    const content = await data.text();
    return sendSuccess(res, 200, 'Isi berkas rekap berhasil diambil.', {
      file_name: matched.name,
      size_bytes: Buffer.byteLength(content, 'utf-8'),
      updated_at: matched.updated_at || null,
      content,
    });
  } catch (error) {
    return next(error);
  }
};

const updateRecap = async (req, res, next) => {
  try {
    const paramCheck = sanitizeAndValidateFileName(req.params.filename);
    if (!paramCheck.isValid) {
      return sendError(res, 400, paramCheck.error);
    }

    const validation = validateUpdateRecap(req.body);
    if (!validation.isValid) {
      return sendError(
        res,
        400,
        'Validasi pembaruan berkas rekap gagal.',
        validation.errors
      );
    }

    const existingFiles = await listUserRecapFiles(req.user.id);
    const currentFile = existingFiles.find(
      (f) => f.name.toLowerCase() === paramCheck.fileName.toLowerCase()
    );

    if (!currentFile) {
      return sendError(
        res,
        404,
        `Berkas rekap '${paramCheck.fileName}' tidak ditemukan.`
      );
    }

    const folder = getUserFolder(req.user.id);
    const oldPath = `${folder}/${currentFile.name}`;
    const targetFileName = validation.data.new_file_name || currentFile.name;
    const isRenaming =
      targetFileName.toLowerCase() !== currentFile.name.toLowerCase();

    if (isRenaming) {
      const targetExists = existingFiles.some(
        (f) => f.name.toLowerCase() === targetFileName.toLowerCase()
      );
      if (targetExists) {
        return sendError(
          res,
          409,
          `Nama tujuan '${targetFileName}' sudah digunakan oleh berkas lain.`
        );
      }
    }

    const supabase = getSupabaseClient();
    const bucket = getRecapBucket();
    const newPath = `${folder}/${targetFileName}`;
    let finalContent = validation.data.content;

    if (isRenaming && finalContent === undefined) {
      const { error: moveError } = await supabase.storage
        .from(bucket)
        .move(oldPath, newPath);
      if (moveError) {
        return sendError(res, 500, 'Gagal mengubah nama berkas rekap.', [
          moveError.message,
        ]);
      }

      const { data: downloaded } = await supabase.storage
        .from(bucket)
        .download(newPath);
      finalContent = downloaded ? await downloaded.text() : '';
    } else if (isRenaming && finalContent !== undefined) {
      const buffer = Buffer.from(finalContent, 'utf-8');
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(newPath, buffer, {
          contentType: 'text/plain; charset=utf-8',
          upsert: false,
        });
      if (uploadError) {
        return sendError(res, 500, 'Gagal menyimpan berkas rekap baru.', [
          uploadError.message,
        ]);
      }
      await supabase.storage.from(bucket).remove([oldPath]);
    } else {
      const buffer = Buffer.from(finalContent, 'utf-8');
      const { error: overwriteError } = await supabase.storage
        .from(bucket)
        .upload(oldPath, buffer, {
          contentType: 'text/plain; charset=utf-8',
          upsert: true,
        });
      if (overwriteError) {
        return sendError(res, 500, 'Gagal memperbarui isi berkas rekap.', [
          overwriteError.message,
        ]);
      }
    }

    return sendSuccess(
      res,
      200,
      'Berkas rekap berhasil diperbarui tanpa mengubah data jurnal di database.',
      {
        file_name: targetFileName,
        size_bytes: Buffer.byteLength(finalContent, 'utf-8'),
        content: finalContent,
      }
    );
  } catch (error) {
    return next(error);
  }
};

const deleteRecap = async (req, res, next) => {
  try {
    const paramCheck = sanitizeAndValidateFileName(req.params.filename);
    if (!paramCheck.isValid) {
      return sendError(res, 400, paramCheck.error);
    }

    const existingFiles = await listUserRecapFiles(req.user.id);
    const currentFile = existingFiles.find(
      (f) => f.name.toLowerCase() === paramCheck.fileName.toLowerCase()
    );

    if (!currentFile) {
      return sendError(
        res,
        404,
        `Berkas rekap '${paramCheck.fileName}' tidak ditemukan.`
      );
    }

    const supabase = getSupabaseClient();
    const bucket = getRecapBucket();
    const filePath = `${getUserFolder(req.user.id)}/${currentFile.name}`;

    const { error } = await supabase.storage.from(bucket).remove([filePath]);
    if (error) {
      return sendError(res, 500, 'Gagal menghapus berkas rekap.', [
        error.message,
      ]);
    }

    return sendSuccess(
      res,
      200,
      'Berkas rekap berhasil dihapus tanpa memengaruhi data jurnal di database.',
      null
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRecap,
  getAllRecaps,
  getRecapByName,
  updateRecap,
  deleteRecap,
};