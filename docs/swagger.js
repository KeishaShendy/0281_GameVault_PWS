const systemAuthPaths = require('./paths/systemAuth');
const usersGenresPaths = require('./paths/usersGenres');
const gamesJournalsPaths = require('./paths/gamesJournals');
const recapsPaths = require('./paths/recaps');

const buildSwaggerSpec = () => {
  const servers = [
    {
      url: '/',
      description: 'Server Aktif (Otomatis Lokal / Vercel)',
    },
    {
      url: `http://localhost:${process.env.PORT || 3000}`,
      description: 'Development Lokal',
    },
  ];

  if (process.env.PRODUCTION_URL) {
    servers.push({
      url: process.env.PRODUCTION_URL,
      description: 'Production (Vercel)',
    });
  }

  return {
    openapi: '3.0.3',
    info: {
      title: 'GameVault REST API (PWS 0281)',
      version: '1.0.0',
      description:
        'Backend REST API aplikasi pencatatan jurnal & katalog koleksi video game GameVault berbasis Node.js, Express.js, Sequelize ORM, dan PostgreSQL (Supabase). Dilengkapi autentikasi JWT HS256, Atomic Refresh Token Rotation, RBAC (ADMIN & GAMER), 5 fitur CRUDS penuh, serta Cloud File Storage (.txt).',
      contact: {
        name: 'Keisha Shendy Fadhillah Arrafli (20240140281)',
        url: 'https://github.com/KeishaShendy/0281_GameVault_PWS',
      },
    },
    servers,
    tags: [
      { name: 'System', description: 'Status server dan konektivitas database Supabase' },
      { name: 'Auth', description: 'Registrasi, Login JWT, Refresh Token Rotation, dan Logout' },
      { name: 'Users (CRUDS 1)', description: 'Manajemen profil mandiri & akun pengguna (Admin)' },
      { name: 'Genres (CRUDS 2)', description: 'Data master genre game dengan proteksi FK 409' },
      { name: 'Games (CRUDS 3)', description: 'Katalog judul game berelasi genre + filter & search' },
      { name: 'Journals (CRUDS 4)', description: 'Jurnal & ulasan bermain (ownership Gamer & moderasi Admin)' },
      { name: 'Recaps (CRUDS 5)', description: 'Manajemen berkas rekap jurnal .txt privat per Gamer (Supabase Storage)' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description:
            'Masukkan JWT access_token hasil login (tanpa mengetik kata "Bearer ").',
        },
      },
      schemas: {
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operasi berhasil.' },
            data: { nullable: true },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validasi data gagal.' },
            errors: {
              type: 'array',
              items: { type: 'string' },
              example: ['Detail kesalahan validasi'],
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 2 },
            full_name: { type: 'string', example: 'Keisha Shendy Fadhillah Arrafli' },
            username: { type: 'string', example: 'shendy' },
            email: { type: 'string', format: 'email', example: 'shendy@gamevault.com' },
            role: { type: 'string', enum: ['ADMIN', 'GAMER'], example: 'GAMER' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Genre: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Action RPG' },
            description: { type: 'string', nullable: true, example: 'Permainan aksi dengan pengembangan karakter.' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Game: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            genre_id: { type: 'integer', example: 1 },
            genre_name: { type: 'string', example: 'Action RPG' },
            title: { type: 'string', example: 'Elden Ring' },
            platform: { type: 'string', example: 'PC' },
            release_year: { type: 'integer', example: 2022 },
            developer: { type: 'string', example: 'FromSoftware' },
            synopsis: { type: 'string', nullable: true, example: 'Action RPG open-world di Lands Between.' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Journal: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            user_id: { type: 'integer', example: 2 },
            game_id: { type: 'integer', example: 1 },
            entry_title: { type: 'string', example: 'Eksplorasi Awal Limgrave' },
            review_content: { type: 'string', example: 'Pertarungan bos sangat menantang dan desain dunia luas.' },
            rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
            play_status: { type: 'string', enum: ['PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'], example: 'PLAYING' },
            play_hours: { type: 'number', example: 18.5 },
            played_date: { type: 'string', format: 'date', example: '2026-12-20' },
            game_title: { type: 'string', example: 'Elden Ring' },
            username: { type: 'string', example: 'shendy' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        RecapFile: {
          type: 'object',
          properties: {
            file_name: { type: 'string', example: 'rekap_desember.txt' },
            size_bytes: { type: 'integer', example: 512 },
            updated_at: { type: 'string', format: 'date-time', nullable: true },
            content: { type: 'string', example: '=== GAMEVAULT JOURNAL RECAP ===' },
          },
        },
      },
    },
    paths: {
      ...systemAuthPaths,
      ...usersGenresPaths,
      ...gamesJournalsPaths,
      ...recapsPaths,
    },
  };
};

const renderSwaggerHtml = () => `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GameVault REST API — Swagger UI</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; }
    .swagger-ui .topbar { background-color: #1e293b; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/api-docs.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: 'StandaloneLayout'
      });
    };
  </script>
</body>
</html>`;

module.exports = {
  buildSwaggerSpec,
  renderSwaggerHtml,
};