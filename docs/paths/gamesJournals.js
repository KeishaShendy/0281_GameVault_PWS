module.exports = {
  '/api/games': {
    get: {
      tags: ['Games (CRUDS 3)'],
      summary: 'Daftar, cari, dan filter katalog judul game (Admin & Gamer)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Cari judul game, platform, atau developer (Op.iLike)',
        },
        {
          name: 'genre_id',
          in: 'query',
          schema: { type: 'integer' },
          description: 'Filter berdasarkan ID genre',
        },
      ],
      responses: {
        200: { description: 'Daftar katalog game beserta genre_name' },
        400: { description: 'Parameter genre_id tidak valid' },
        401: { description: 'Unauthorized' },
      },
    },
    post: {
      tags: ['Games (CRUDS 3)'],
      summary: 'Tambah judul game baru ke katalog (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['genre_id', 'title', 'platform', 'release_year', 'developer'],
              properties: {
                genre_id: { type: 'integer', example: 1 },
                title: { type: 'string', example: 'Sekiro: Shadows Die Twice' },
                platform: { type: 'string', example: 'PC' },
                release_year: { type: 'integer', example: 2019 },
                developer: { type: 'string', example: 'FromSoftware' },
                synopsis: { type: 'string', example: 'Aksi shinobi di era Sengoku Jepang.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Judul game berhasil ditambahkan' },
        400: { description: 'Validasi gagal (termasuk rentang tahun 1970 s.d. tahun+1)' },
        403: { description: 'Hanya diizinkan untuk ADMIN' },
        409: { description: 'Kombinasi title dan platform sudah terdaftar' },
      },
    },
  },
  '/api/games/{id}': {
    get: {
      tags: ['Games (CRUDS 3)'],
      summary: 'Lihat detail satu game beserta informasi genre',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Detail game berhasil diambil' },
        400: { description: 'ID tidak valid' },
        404: { description: 'Judul game tidak ditemukan' },
      },
    },
    put: {
      tags: ['Games (CRUDS 3)'],
      summary: 'Perbarui data judul game (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['genre_id', 'title', 'platform', 'release_year', 'developer'],
              properties: {
                genre_id: { type: 'integer', example: 1 },
                title: { type: 'string', example: 'Elden Ring' },
                platform: { type: 'string', example: 'PC' },
                release_year: { type: 'integer', example: 2022 },
                developer: { type: 'string', example: 'FromSoftware' },
                synopsis: { type: 'string', example: 'Sinopsis terbaru game.' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Data game berhasil diperbarui' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Forbidden' },
        404: { description: 'Game tidak ditemukan' },
        409: { description: 'Kombinasi title dan platform duplikat' },
      },
    },
    delete: {
      tags: ['Games (CRUDS 3)'],
      summary: 'Hapus judul game (tolak 409 jika masih dirujuk journals — Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Judul game berhasil dihapus' },
        403: { description: 'Forbidden' },
        404: { description: 'Game tidak ditemukan' },
        409: { description: 'Conflict — game masih memiliki entri jurnal' },
      },
    },
  },
  '/api/journals': {
    get: {
      tags: ['Journals (CRUDS 4)'],
      summary: 'Daftar, cari & filter jurnal (Gamer: milik sendiri; Admin: semua pengguna)',
      security: [{ BearerAuth: [] }],
      parameters: [
        { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari judul catatan, ulasan, atau judul game' },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'] }, description: 'Filter play_status (mendukung juga query play_status)' },
        { name: 'rating', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 5 }, description: 'Filter rating 1–5' },
        { name: 'game_id', in: 'query', schema: { type: 'integer' }, description: 'Filter berdasarkan ID game' },
        { name: 'user_id', in: 'query', schema: { type: 'integer' }, description: 'Filter berdasarkan ID user (khusus Admin)' },
      ],
      responses: {
        200: { description: 'Daftar jurnal berhasil diambil' },
        400: { description: 'Parameter filter tidak valid' },
        401: { description: 'Unauthorized' },
      },
    },
    post: {
      tags: ['Journals (CRUDS 4)'],
      summary: 'Buat entri jurnal/review bermain baru (Khusus Gamer; user_id dari JWT)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['game_id', 'entry_title', 'review_content', 'rating', 'play_status', 'play_hours', 'played_date'],
              properties: {
                game_id: { type: 'integer', example: 1 },
                entry_title: { type: 'string', example: 'Menaklukkan Margit the Fell Omen' },
                review_content: { type: 'string', example: 'Pola serangan cukup sulit dipelajari, tetapi sangat memuaskan.' },
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                play_status: { type: 'string', enum: ['PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'], example: 'PLAYING' },
                play_hours: { type: 'number', example: 12.5 },
                played_date: { type: 'string', format: 'date', example: '2026-12-27' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Entri jurnal berhasil ditambahkan' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Hanya diizinkan untuk peran GAMER' },
      },
    },
  },
  '/api/journals/{id}': {
    get: {
      tags: ['Journals (CRUDS 4)'],
      summary: 'Lihat detail satu jurnal (Gamer cek kepemilikan 403; Admin pantau semua)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Detail jurnal berhasil diambil' },
        403: { description: 'Ditolak — bukan pemilik jurnal' },
        404: { description: 'Jurnal tidak ditemukan' },
      },
    },
    put: {
      tags: ['Journals (CRUDS 4)'],
      summary: 'Sunting jurnal milik sendiri (Khusus Gamer pemilik; Admin ditolak 403)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['entry_title', 'review_content', 'rating', 'play_status', 'play_hours', 'played_date'],
              properties: {
                entry_title: { type: 'string', example: 'Update Progres Stormveil Castle' },
                review_content: { type: 'string', example: 'Level karakter sudah cukup kuat untuk melawan Godrick.' },
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                play_status: { type: 'string', enum: ['PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'], example: 'COMPLETED' },
                play_hours: { type: 'number', example: 35.0 },
                played_date: { type: 'string', format: 'date', example: '2026-12-27' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Jurnal berhasil diperbarui' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Ditolak — bukan pemilik atau peran Admin' },
        404: { description: 'Jurnal tidak ditemukan' },
      },
    },
    delete: {
      tags: ['Journals (CRUDS 4)'],
      summary: 'Hapus jurnal (Gamer: milik sendiri; Admin: moderasi)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Jurnal berhasil dihapus (data: null)' },
        403: { description: 'Ditolak — Gamer bukan pemilik jurnal' },
        404: { description: 'Jurnal tidak ditemukan' },
      },
    },
  },
};