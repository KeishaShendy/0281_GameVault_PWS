module.exports = {
  '/api/health': {
    get: {
      tags: ['System'],
      summary: 'Cek status server dan koneksi database Supabase',
      responses: {
        200: { description: 'Server dan koneksi database aktif' },
        500: { description: 'Gagal terhubung ke database' },
      },
    },
  },
  '/api/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Registrasi akun calon Gamer baru (role otomatis GAMER)',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['full_name', 'username', 'email', 'password'],
              properties: {
                full_name: { type: 'string', example: 'Budi Santoso' },
                username: { type: 'string', example: 'budigamer' },
                email: { type: 'string', format: 'email', example: 'budi@gamevault.com' },
                password: { type: 'string', minLength: 8, example: 'password123' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Registrasi berhasil' },
        400: { description: 'Validasi gagal' },
        409: { description: 'Username atau email sudah terdaftar' },
      },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Login Admin atau Gamer menggunakan email/username dan password',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['identifier', 'password'],
              properties: {
                identifier: { type: 'string', example: 'shendy@gamevault.com' },
                password: { type: 'string', example: 'password123' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Login berhasil, menerbitkan access_token & refresh_token' },
        400: { description: 'Validasi input gagal' },
        401: { description: 'Kredensial tidak valid' },
      },
    },
  },
  '/api/auth/refresh': {
    post: {
      tags: ['Auth'],
      summary: 'Rotasi atomik refresh token & penerbitan pasangan token baru',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['refresh_token'],
              properties: {
                refresh_token: { type: 'string', example: '<refresh_token_aktif>' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Token baru diterbitkan' },
        400: { description: 'refresh_token wajib diisi' },
        401: { description: 'Token tidak valid, kedaluwarsa, atau reuse terdeteksi (seluruh family dicabut)' },
      },
    },
  },
  '/api/auth/logout': {
    post: {
      tags: ['Auth'],
      summary: 'Cabut sesi refresh token aktif milik pengguna',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['refresh_token'],
              properties: {
                refresh_token: { type: 'string', example: '<refresh_token_aktif>' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Logout berhasil dan sesi dicabut (data: null)' },
        400: { description: 'Validasi gagal' },
        401: { description: 'Token tidak sah' },
        403: { description: 'Refresh token bukan milik akun ini' },
      },
    },
  },
};