# GameVault REST API — Project Akhir Pengembangan Web Service (PWS)

Backend REST API untuk aplikasi **GameVault** (Jurnal & Manajemen Koleksi Video Game) berbasis **Node.js, Express.js, Sequelize ORM, PostgreSQL (Supabase), Supabase Storage, dan Swagger/OpenAPI 3.0**, yang telah dideploy secara online di **Vercel**.

- **Nama:** Keisha Shendy Fadhillah Arrafli
- **NIM / Kelas:** 20240140281 / Kelas F (Teknologi Informasi — UMY)
- **Repository GitHub:** https://github.com/KeishaShendy/0281_GameVault_PWS
- **Live API (Vercel):** https://0281-game-vault-pws.vercel.app
- **Swagger UI Online:** https://0281-game-vault-pws.vercel.app/api-docs
- **ERD (Google Docs):** https://docs.google.com/document/d/1xPM9MBuLiQ4eElCNuChDl4aZDWUZOsOaZiELhPMdyUU/edit?usp=sharing
- **Use Case Diagram (Google Docs):** https://docs.google.com/document/d/1xPM9MBuLiQ4eElCNuChDl4aZDWUZOsOaZiELhPMdyUU/edit?usp=sharing

---

## 1. Menjalankan di Lokal

1. **Clone repository dan masuk ke direktori proyek:**
   ```bash
   git clone [https://github.com/KeishaShendy/0281_GameVault_PWS.git](https://github.com/KeishaShendy/0281_GameVault_PWS.git)
   cd 0281_GameVault_PWS
   ```

2. **Install seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Siapkan file environment `.env`:**
   Salin `.env.example` menjadi `.env`:
   - Windows (`cmd`):
     ```cmd
     copy .env.example .env
     ```
   - macOS / Linux:
     ```bash
     cp .env.example .env
     ```

   Lengkapi konfigurasi `.env`:
   ```env
   # Server
   PORT=3000
   NODE_ENV=development

   # Database PostgreSQL (Supabase - wajib Session pooler port 5432)
   DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<PASSWORD>@<HOST>[.pooler.supabase.com:5432/postgres](https://.pooler.supabase.com:5432/postgres)
   DB_SSL=true

   # JWT Authentication (minimal 32 karakter acak)
   JWT_ACCESS_SECRET=<HASIL_GENERATE_CRYPTO_64_HEX>
   JWT_ISSUER=gamevault-api
   JWT_AUDIENCE=gamevault-client
   JWT_ACCESS_EXPIRES_IN=15m
   REFRESH_TOKEN_TTL_DAYS=7

   # Supabase Storage (CRUDS 5 - bucket privat gamevault-recaps)
   SUPABASE_URL=https://<PROJECT_REF>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<SUPABASE_SECRET_KEY>
   SUPABASE_RECAP_BUCKET=gamevault-recaps

   # CORS & Swagger Production URL
   CORS_ORIGIN=http://localhost:3000
   PRODUCTION_URL=[https://0281-game-vault-pws.vercel.app](https://0281-game-vault-pws.vercel.app)
   ```

   Catatan konfigurasi:
   - Gunakan URI **Session pooler** (`*.pooler.supabase.com`, port `5432`, user `postgres.<PROJECT_REF>`) pada menu **Connect → Direct → Session pooler** Supabase agar kompatibel di jaringan IPv4 dan Vercel serverless.
   - Generate `JWT_ACCESS_SECRET` acak menggunakan:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - Buat bucket **privat** (*Public bucket* tidak dicentang) bernama `gamevault-recaps` di menu **Storage** Supabase, lalu isi `SUPABASE_SERVICE_ROLE_KEY` dengan **Secret Key** (`sb_secret_...`) dari **Connect → Server** atau **Project Settings → API Keys**.

4. **Uji koneksi ke database Supabase:**
   ```bash
   npm run db:test
   ```
   Pastikan muncul output **`Koneksi Supabase PostgreSQL BERHASIL`**.

5. **Sinkronisasi 5 tabel dan jalankan seeder data awal:**
   ```bash
   npm run seed
   ```

6. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Server berjalan di `http://localhost:3000`. Verifikasi kesehatan server melalui `http://localhost:3000/api/health` (target: HTTP `200` dengan `"status": "UP"`).

### Akun Uji Default (Seeder)

| Role | Email | Username | Password |
| :--- | :--- | :--- | :--- |
| `ADMIN` | `admin@gamevault.com` | `admin` | `admin123` |
| `GAMER` | `shendy@gamevault.com` | `shendy` | `password123` |

---

## 2. Pengujian melalui Swagger UI

Dokumentasi interaktif OpenAPI 3.0.3 dimuat menggunakan aset CDN agar tampil penuh baik di lokal maupun di Vercel serverless.

- **Swagger UI Lokal:** `http://localhost:3000/api-docs`
- **Swagger UI Online (Vercel):** https://0281-game-vault-pws.vercel.app/api-docs
- **Spesifikasi OpenAPI JSON:** https://0281-game-vault-pws.vercel.app/api-docs.json

### Langkah Pengujian & Otorisasi Bearer Token

1. **Pilih Server:** Pada dropdown **Servers**, biarkan pilihan default **`/ - Server Aktif (Otomatis Lokal / Vercel)`**.
2. **Uji Healthcheck (Publik):** Buka grup **System** → `GET /api/health` → klik **Try it out** → **Execute** (target: `200 OK`, `"status": "UP"`).
3. **Login:** Buka grup **Auth** → `POST /api/auth/login` → **Try it out** → masukkan kredensial akun uji (Gamer: `shendy@gamevault.com` / `password123` atau Admin: `admin@gamevault.com` / `admin123`) → **Execute**.
4. **Authorize Bearer Token:** Salin nilai `data.access_token` (tanpa tanda kutip) → klik tombol **Authorize** di kanan atas → tempel token ke kolom **Value** (*tanpa* menulis kata `Bearer `) → klik **Authorize** → **Close**.
5. **Uji Endpoint Terproteksi:**
   - **Sebagai GAMER:** uji `GET /api/users/me` (`200`), `GET /api/games?search=elden&genre_id=1` (`200`), `POST /api/journals` (`201`), `GET /api/journals?search=elden&status=PLAYING` (`200`), `POST /api/recaps` (`201`), `GET /api/recaps?search=rekap` (`200`), serta penolakan RBAC pada `POST /api/genres` (`403 Forbidden`).
   - **Sebagai ADMIN:** login ulang dengan akun Admin, perbarui token di **Authorize**, lalu uji `GET /api/users?search=shendy` (`200`), proteksi hapus akun sendiri `DELETE /api/users/1` (`403`), proteksi FK `DELETE /api/genres/1` (`409 Conflict`), serta penolakan edit jurnal milik Gamer pada `PUT /api/journals/1` (`403`).
   - **Uji Refresh Token Rotation & Reuse Detection:** jalankan `POST /api/auth/refresh` dengan `refresh_token` aktif (`200`), lalu kirim ulang `refresh_token` lama yang sama (`401 Unauthorized` — seluruh `session_family_id` dicabut).

### Bukti Screenshot Pengujian Online (Vercel, Swagger UI & Postman)

| No | Pengujian | Bukti Tangkapan Layar |
| :---: | :--- | :--- |
| 1 | Healthcheck Live Vercel (`/api/health`) | ![Healthcheck Live](docs/screenshots/01-health-live.png) |
| 2 | Tampilan Swagger UI Online (`/api-docs`) | ![Swagger UI Overview](docs/screenshots/02-swagger-overview.png) |
| 3 | Auth Login & Bearer Authorize | ![Auth Login & Authorize](docs/screenshots/03-auth-login-authorize.png) |
| 4 | CRUDS 1 — Users (Admin) | ![CRUDS 1 Users](docs/screenshots/04-cruds1-users.png) |
| 5 | CRUDS 2 — Genres & Proteksi FK `409` | ![CRUDS 2 Genres](docs/screenshots/05-cruds2-genres.png) |
| 6 | CRUDS 3 — Games (Search & Filter) | ![CRUDS 3 Games](docs/screenshots/06-cruds3-games.png) |
| 7 | CRUDS 4 — Journals (Create / Read) | ![CRUDS 4 Journals](docs/screenshots/07-cruds4-journals.png) |
| 8 | CRUDS 5 — Recaps `.txt` (Supabase Storage) | ![CRUDS 5 Recaps](docs/screenshots/08-cruds5-recaps.png) |

---

## 3. Requirement

### Prasyarat Perangkat Lunak & Layanan
- **Node.js** v18+ (disarankan versi LTS) & **npm**
- **Git**
- Akun **Supabase** (PostgreSQL Cloud + Storage bucket privat `gamevault-recaps`)
- Akun **Vercel** (Deployment Serverless)
- Browser modern (untuk Swagger UI) dan/atau **Postman**

### Dependensi & Stack Teknis
- **Framework:** Node.js, Express.js, `cors`, `dotenv`
- **Database & ORM:** PostgreSQL (Supabase Session Pooler + SSL), `sequelize`, `pg`, `pg-hstore`
- **Autentikasi & Keamanan:** `bcrypt` (hash sandi min. 8 karakter), `jsonwebtoken` (JWT HS256), `crypto` (SHA-256 opaque refresh token)
- **Cloud File Storage:** `@supabase/supabase-js` (file rekap jurnal `.txt` UTF-8 privat per akun)
- **Dokumentasi API:** OpenAPI 3.0.3 modular + Swagger UI (aset CDN `swagger-ui-dist@5.17.14`)

### Kebutuhan Fungsional & Keselarasan SRS v1.3
- **Database Relasional (5 Tabel — 41 Atribut):** `users` (8), `genres` (5), `games` (9), `journals` (11), dan `user_sessions` (8) dengan aturan `ON DELETE RESTRICT` (`genres -> games`, `games -> journals`), `ON DELETE CASCADE` (`users -> journals`, `users -> user_sessions`), serta `ON UPDATE CASCADE`.
- **Autentikasi & Otorisasi RBAC (`ADMIN` & `GAMER`):**
  - Register publik otomatis menetapkan role `GAMER`; Login mendukung `email` atau `username`.
  - Middleware `verifyToken` memverifikasi JWT HS256 dan memeriksa **role terkini di tabel `users`** (`REQ-6`).
  - Rotasi refresh token atomik dengan transaksi Sequelize + *reuse detection* via `session_family_id` dan `used_at` (`REQ-7`–`REQ-8`).
  - Perubahan sandi atau role otomatis mencabut seluruh sesi aktif (`revoked_at`, `REQ-12`).
- **5 Fitur CRUDS Lengkap (32 Endpoint `/api/*`):**
  1. **CRUDS 1 — Users & Profil (`/api/users`, `/api/users/me`):** Manajemen akun khusus Admin, pencarian `Op.iLike`, proteksi hapus akun sendiri (`403`), serta flag `relogin` saat ganti password sendiri.
  2. **CRUDS 2 — Genres (`/api/genres`):** CRUD master genre, validasi nama unik (`409`), search `Op.iLike`, proteksi hapus FK (`409`).
  3. **CRUDS 3 — Games (`/api/games`):** Relasi `genre_name`, search + filter `genre_id`, validasi dinamis `release_year` (`1970` s.d. tahun berjalan + 1), cek unik `title + platform` (`409`), proteksi hapus FK (`409`).
  4. **CRUDS 4 — Journals (`/api/journals`):** `user_id` diambil paksa dari `sub` JWT, isolasi kepemilikan Gamer (`403`), Admin pantau & moderasi hapus (`403` saat edit), search + filter `status`/`play_status`/`rating`/`game_id`.
  5. **CRUDS 5 — Recaps `.txt` (`/api/recaps`):** Ekspor/baca/ubah/cari/hapus file teks `.txt` UTF-8 di bucket privat Supabase Storage (`journals_user_<user_id>/`), anti karakter ilegal & anti *path traversal* (`..`), tanpa mengubah data di tabel `journals`.

### Kebutuhan Nonfungsional & Standar API
- **Format Respons JSON Konsisten:** Sukses `{ "success": true, "message": "...", "data": ... }` dan gagal `{ "success": false, "message": "...", "errors": [...] }`. Operasi `DELETE` dan logout mengembalikan HTTP `200 OK` dengan `data: null`.
- **HTTP Status Code:** `200`, `201`, `400`, `401`, `403`, `404`, `409`, `413`, `500`, `503`.
- **Stabilitas Serverless Vercel:** Pemisahan `src/app.js`, `server.js`, dan `api/index.js`, rewrite `vercel.json`, batas ukuran payload `1mb`, serta batas pool produksi (`max: 2`, `idle: 5000`, `evict: 5000`).

---

## Ringkasan Endpoint (32 Endpoint `/api/*`)

| Modul | Endpoint | Method | Akses |
| :--- | :--- | :--- | :--- |
| System | `/api/health` | `GET` | Publik |
| Auth | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout` | `POST` | Publik / Auth |
| CRUDS 1: Users | `/api/users/me` | `GET`, `PUT` | Auth |
| CRUDS 1: Users | `/api/users`, `/api/users/:id` | `GET`, `POST`, `PUT`, `DELETE` | `ADMIN` |
| CRUDS 2: Genres | `/api/genres`, `/api/genres/:id` | `GET` (Auth), `POST`/`PUT`/`DELETE` (`ADMIN`) | Auth / `ADMIN` |
| CRUDS 3: Games | `/api/games`, `/api/games/:id` | `GET` (Auth), `POST`/`PUT`/`DELETE` (`ADMIN`) | Auth / `ADMIN` |
| CRUDS 4: Journals | `/api/journals`, `/api/journals/:id` | `GET` (Auth), `POST`/`PUT` (`GAMER`), `DELETE` (`GAMER`/`ADMIN`) | Auth / RBAC |
| CRUDS 5: Recaps | `/api/recaps`, `/api/recaps/:filename` | `GET`, `POST`, `PUT`, `DELETE` | `GAMER` |

## Struktur Proyek & Progress (5 Tahap — 30 Commit Bertahap)

```text
0281_GameVault_PWS/
├── api/index.js          # Entry point serverless Vercel
├── config/               # Konfigurasi Sequelize SSL & Supabase Storage
├── controllers/          # Logika bisnis (Auth & CRUDS 1–5)
├── docs/                 # OpenAPI 3.0 modular, Swagger UI CDN, & screenshots/
├── middlewares/          # verifyToken (cek role DB), requireRole, errorHandler
├── models/               # 5 Model Sequelize & relasi (User, UserSession, Genre, Game, Journal)
├── routes/               # Definisi route modular per entitas
├── seeders/seed.js       # Seeder akun uji & data awal
├── src/app.js            # Konfigurasi Express, CORS, Swagger, mounting routes
├── utils/                # responseHelper & tokenHelper (JWT HS256 & SHA-256)
├── validations/          # Validasi input ketat per modul
├── server.js             # Entry point server lokal
├── vercel.json           # Rewrite serverless Vercel
└── README.md
```

- **Tahap 1 — 22 Desember 2026 (Commit #1):** Inisialisasi struktur proyek awal (`package.json`, `.gitignore`, dan `.env.example`).
- **Tahap 2 — 23 Desember 2026 (Commit #2 – #11):** Konfigurasi Sequelize PostgreSQL SSL Supabase, `responseHelper` & global error handler, definisi 5 model Sequelize beserta relasi dan seeder awal, entry point Express modular + `/api/health`, serta sistem autentikasi penuh (JWT HS256, opaque refresh token SHA-256, middleware `verifyToken` & RBAC, register/login, rotasi refresh token atomik, *reuse detection*, dan logout).
- **Tahap 3 — 24 Desember 2026 (Commit #12 – #21):** Implementasi lengkap 5 fitur CRUDS (`CRUDS 1 Users` + profil `/api/users/me`, `CRUDS 2 Genres` + proteksi FK `409`, `CRUDS 3 Games` + search/filter & FK `409`, `CRUDS 4 Journals` + ownership/moderasi, dan `CRUDS 5 Recaps` `.txt` via Supabase Storage) serta *hardening* global error handler Sequelize dan konfigurasi CORS dinamis.
- **Tahap 4 — 27 Desember 2026 (Commit #22 – #29):** Dokumentasi penuh OpenAPI 3.0 & Swagger UI CDN untuk seluruh modul (System, Auth, CRUDS 1–5), konfigurasi deployment serverless Vercel dan optimasi pool Supabase, penyelarasan flag `relogin` pada `PUT /api/users/me` sesuai SRS v1.3, serta penulisan draf awal `README.md`.
- **Tahap 5 — 28 Desember 2026 (Commit #30):** Penambahan 8 bukti tangkapan layar pengujian online (`docs/screenshots`), finalisasi tautan aktif ERD & Use Case Google Docs, serta perapian akhir dokumentasi `README.md`.