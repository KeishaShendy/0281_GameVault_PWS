module.exports = {
  '/api/recaps': {
    get: {
      tags: ['Recaps (CRUDS 5)'],
      summary: 'Daftar & cari berkas rekap jurnal .txt milik Gamer (Supabase Storage)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'search',
          in: 'query',
          schema: { type: 'string' },
          description: 'Cari nama berkas .txt secara case-insensitive',
        },
      ],
      responses: {
        200: { description: 'Daftar berkas rekap berhasil diambil' },
        401: { description: 'Unauthorized' },
        403: { description: 'Hanya diizinkan untuk peran GAMER' },
      },
    },
    post: {
      tags: ['Recaps (CRUDS 5)'],
      summary: 'Ekspor seluruh jurnal Gamer menjadi berkas rekap .txt UTF-8 privat',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['file_name'],
              properties: {
                file_name: {
                  type: 'string',
                  example: 'rekap_desember_2026.txt',
                  description: 'Bebas karakter ilegal dan pola path traversal (..)',
                },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Berkas rekap .txt berhasil diekspor' },
        400: { description: 'Nama berkas tidak valid atau belum ada jurnal untuk diekspor' },
        403: { description: 'Hanya diizinkan untuk GAMER' },
        409: { description: 'Nama berkas sudah ada' },
      },
    },
  },
  '/api/recaps/{filename}': {
    get: {
      tags: ['Recaps (CRUDS 5)'],
      summary: 'Baca isi teks berkas rekap .txt milik Gamer',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'filename',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'rekap_desember_2026.txt' },
        },
      ],
      responses: {
        200: { description: 'Isi berkas rekap berhasil dibaca' },
        400: { description: 'Nama berkas tidak valid' },
        404: { description: 'Berkas tidak ditemukan' },
      },
    },
    put: {
      tags: ['Recaps (CRUDS 5)'],
      summary: 'Ubah nama dan/atau isi berkas rekap .txt tanpa mengubah database journals',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'filename',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'rekap_desember_2026.txt' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                new_file_name: { type: 'string', example: 'rekap_final_2026.txt' },
                content: { type: 'string', example: 'Catatan rekap jurnal yang sudah disunting.' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Berkas rekap berhasil diperbarui' },
        400: { description: 'Validasi gagal' },
        404: { description: 'Berkas tidak ditemukan' },
        409: { description: 'Nama tujuan sudah digunakan' },
      },
    },
    delete: {
      tags: ['Recaps (CRUDS 5)'],
      summary: 'Hapus berkas rekap .txt tanpa memengaruhi data journals di database',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'filename',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'rekap_final_2026.txt' },
        },
      ],
      responses: {
        200: { description: 'Berkas rekap berhasil dihapus (data: null)' },
        400: { description: 'Nama berkas tidak valid' },
        404: { description: 'Berkas tidak ditemukan' },
      },
    },
  },
};