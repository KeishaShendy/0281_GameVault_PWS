module.exports = {
  '/api/users/me': {
    get: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Ambil profil akun yang sedang login (Admin & Gamer)',
      security: [{ BearerAuth: [] }],
      responses: {
        200: { description: 'Profil pengguna berhasil diambil' },
        401: { description: 'Token tidak sah atau akun tidak aktif' },
      },
    },
    put: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Perbarui profil sendiri (ubah password otomatis cabut sesi)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                full_name: { type: 'string', example: 'Keisha Shendy' },
                username: { type: 'string', example: 'shendy' },
                password: { type: 'string', minLength: 8, example: 'passwordBaru123' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Profil diperbarui (+ flag relogin)' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Ditolak jika mencoba mengubah role' },
        409: { description: 'Username sudah dipakai' },
      },
    },
  },
  '/api/users': {
    get: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Daftar & pencarian pengguna (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Cari nama lengkap, username, atau email (case-insensitive)',
        },
      ],
      responses: {
        200: { description: 'Daftar pengguna berhasil diambil' },
        401: { description: 'Unauthorized' },
        403: { description: 'Hanya diizinkan untuk ADMIN' },
      },
    },
    post: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Tambah pengguna baru (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['full_name', 'username', 'email', 'password', 'role'],
              properties: {
                full_name: { type: 'string', example: 'Admin Kedua' },
                username: { type: 'string', example: 'admin2' },
                email: { type: 'string', format: 'email', example: 'admin2@gamevault.com' },
                password: { type: 'string', minLength: 8, example: 'admin12345' },
                role: { type: 'string', enum: ['ADMIN', 'GAMER'], example: 'GAMER' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Pengguna berhasil ditambahkan' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Forbidden' },
        409: { description: 'Username atau email duplikat' },
      },
    },
  },
  '/api/users/{id}': {
    get: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Lihat detail satu pengguna berdasarkan ID (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Detail pengguna berhasil diambil' },
        400: { description: 'ID tidak valid' },
        403: { description: 'Forbidden' },
        404: { description: 'Pengguna tidak ditemukan' },
      },
    },
    put: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Ubah data/peran pengguna lain (ubah sandi/role cabut sesi — Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['full_name', 'username', 'email', 'role'],
              properties: {
                full_name: { type: 'string', example: 'Keisha Shendy' },
                username: { type: 'string', example: 'shendy' },
                email: { type: 'string', format: 'email', example: 'shendy@gamevault.com' },
                role: { type: 'string', enum: ['ADMIN', 'GAMER'], example: 'GAMER' },
                password: { type: 'string', minLength: 8, description: 'Opsional' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Data pengguna berhasil diperbarui' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Forbidden' },
        404: { description: 'Pengguna tidak ditemukan' },
        409: { description: 'Username atau email duplikat' },
      },
    },
    delete: {
      tags: ['Users (CRUDS 1)'],
      summary: 'Hapus akun pengguna lain (CASCADE — tolak 403 jika akun sendiri)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Pengguna berhasil dihapus (CASCADE)' },
        400: { description: 'ID tidak valid' },
        403: { description: 'Dilarang menghapus akun sendiri atau bukan Admin' },
        404: { description: 'Pengguna tidak ditemukan' },
      },
    },
  },
  '/api/genres': {
    get: {
      tags: ['Genres (CRUDS 2)'],
      summary: 'Daftar & cari data master genre (Admin & Gamer)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Cari nama atau deskripsi genre (Op.iLike)',
        },
      ],
      responses: {
        200: { description: 'Daftar genre berhasil diambil' },
        401: { description: 'Unauthorized' },
      },
    },
    post: {
      tags: ['Genres (CRUDS 2)'],
      summary: 'Tambah genre baru (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Simulation' },
                description: { type: 'string', example: 'Permainan simulasi kehidupan atau strategi.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Genre berhasil ditambahkan' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Hanya diizinkan untuk ADMIN' },
        409: { description: 'Nama genre sudah terdaftar' },
      },
    },
  },
  '/api/genres/{id}': {
    get: {
      tags: ['Genres (CRUDS 2)'],
      summary: 'Lihat detail satu genre berdasarkan ID',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Detail genre berhasil diambil' },
        400: { description: 'ID tidak valid' },
        404: { description: 'Genre tidak ditemukan' },
      },
    },
    put: {
      tags: ['Genres (CRUDS 2)'],
      summary: 'Ubah data genre (Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Action RPG' },
                description: { type: 'string', example: 'Deskripsi genre terbaru.' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Genre berhasil diperbarui' },
        400: { description: 'Validasi gagal' },
        403: { description: 'Forbidden' },
        404: { description: 'Genre tidak ditemukan' },
        409: { description: 'Nama genre duplikat' },
      },
    },
    delete: {
      tags: ['Genres (CRUDS 2)'],
      summary: 'Hapus genre (tolak 409 jika masih dirujuk games — Khusus Admin)',
      security: [{ BearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Genre berhasil dihapus' },
        403: { description: 'Forbidden' },
        404: { description: 'Genre tidak ditemukan' },
        409: { description: 'Conflict — genre masih digunakan tabel games' },
      },
    },
  },
};