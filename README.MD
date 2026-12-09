# MiniShop

MiniShop adalah aplikasi toko daring sederhana untuk demonstrasi katalog, keranjang, checkout, dan pengelolaan produk serta pesanan. Frontend React memakai REST API Laravel; data produk, stok, dan pesanan tersimpan di database.

## Fitur

- Katalog produk dengan pencarian, kategori, urutan harga, dan pagination.
- Detail produk, ketersediaan stok, dan quantity selector.
- Keranjang yang disimpan di `localStorage`; stok dan harga disegarkan dari API.
- Checkout tanpa payment gateway. Backend menghitung harga dari database, mengunci baris stok selama transaksi, menyimpan snapshot item, dan mengurangi stok hanya saat order berhasil.
- Area admin dengan login token Sanctum, ringkasan dashboard, CRUD produk, dan daftar/detail order.
- Loading, error, empty state, validasi, dan konfirmasi penghapusan.

## Teknologi

- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router, Axios, Lucide React, Sonner.
- Backend: Laravel 13, PHP 8.3+, Eloquent, Form Request, Laravel Sanctum.
- Database: MySQL dari konfigurasi contoh Laravel; SQLite juga didukung untuk setup lokal atau pengujian.

## Struktur Proyek

```text
Backend/    Laravel REST API, migrations, seeders, dan feature tests
Frontend/   React + TypeScript customer dan admin app
README.md   Panduan proyek dan API
AI_USAGE.md Catatan bantuan AI yang terdokumentasi
```

## Prasyarat

- PHP 8.3 atau lebih baru dan Composer 2.
- Node.js `^20.19.0` atau `>=22.12.0`, serta npm. Rentang ini mengikuti syarat Vite yang dikunci proyek.
- SQLite PDO untuk database lokal bawaan, atau MySQL jika memilih database tersebut.

## Menjalankan Secara Lokal (Windows / PowerShell)

### 1. Backend

```powershell
Set-Location Backend
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
if (-not (Test-Path database/database.sqlite)) { New-Item -ItemType File database/database.sqlite | Out-Null }
```

`Backend/.env.example` menggunakan MySQL lokal dengan database `laravel`, host `127.0.0.1`, port `3306`, dan user `root`. Buat database tersebut melalui MySQL/phpMyAdmin terlebih dahulu, lalu sesuaikan nilai `DB_*` di `.env` dengan instalasi Laragon kamu. SQLite juga bisa dipakai: ubah `DB_CONNECTION=sqlite` dan buat file `database/database.sqlite` jika belum ada.

Sebelum seeding, atur kredensial admin development jika ingin mengganti nilai bawaan:

```dotenv
ADMIN_NAME="MiniShop Admin"
ADMIN_EMAIL=admin@minishop.test
ADMIN_PASSWORD=Admin@12345
```

Lalu siapkan key, tabel, dan data awal:

```powershell
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

Biarkan proses server berjalan. Seeder membuat empat kategori, sepuluh produk, dan akun admin. Jika database sudah pernah di-seed dan kredensial admin diubah, jalankan `php artisan db:seed --class=AdminSeeder`.

Untuk MySQL, buat database lebih dulu, lalu isi `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `Backend/.env`. Jalankan migration dan seeder dengan perintah yang sama.

### 2. Frontend

Di terminal lain:

```powershell
Set-Location Frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Buka alamat Vite yang tercetak, biasanya `http://localhost:5173`. Vite meneruskan request `/api` ke `http://127.0.0.1:8000`. Jika backend memakai host atau port lain, ubah `VITE_BACKEND_URL` di `Frontend/.env`.

Untuk build produksi frontend:

```powershell
npm run build
```

Build berada di `Frontend/dist`. Saat memakai API dari host terpisah, set `VITE_API_URL` ke base URL API, misalnya `https://api.example.test/api`, lalu pastikan CORS dan fallback SPA pada web server dikonfigurasi untuk deployment tersebut.

## Database

Migration membuat tabel users, sessions, cache, jobs, personal access tokens, categories, products, orders, dan order_items. `DatabaseSeeder` menjalankan admin, kategori, lalu produk. Untuk mengulang seluruh database lokal dari awal, gunakan `php artisan migrate:fresh --seed`; perintah ini menghapus data database yang sedang dipakai.

## Pengujian dan Pemeriksaan

Backend feature tests:

```powershell
Set-Location Backend
php artisan test
```

Test suite memakai SQLite in-memory melalui `phpunit.xml`, jadi tidak mengubah database development. Frontend menyediakan pemeriksaan berikut:

```powershell
Set-Location Frontend
npm run build
npm run lint
```

Belum ada script test otomatis untuk frontend atau browser end-to-end. Pemeriksaan responsive dan click-through perlu dilakukan manual di browser sebelum rilis.

## REST API

Semua endpoint memakai prefix `/api`. Response resource tunggal memakai bentuk `{ "data": ... }`; daftar berpaginasi memakai `data`, `links`, dan `meta`. Error validasi mengembalikan HTTP 422 dengan `message` dan `errors`.

### Publik

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/products` | Daftar produk; query `search`, `category` (slug), `sort`, `page`, `per_page`. Sort: `latest`, `price_asc`, `price_desc`. Default 12 per halaman, maksimum 50. |
| GET | `/api/products/{id}` | Detail produk dan kategori. |
| GET | `/api/categories` | Daftar kategori. |
| POST | `/api/orders` | Checkout. Kirim hanya ID dan jumlah; harga dihitung ulang backend. |

Contoh checkout:

```json
{
  "items": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```

Order berhasil mengembalikan HTTP 201. Produk yang tidak tersedia, jumlah tidak valid, atau stok kurang menghasilkan HTTP 422.

### Admin

`POST /api/admin/login` menerima `email`, `password`, dan opsi `remember`, lalu mengembalikan token Sanctum. Sertakan token sebagai `Authorization: Bearer <token>` pada endpoint admin lain. Login dibatasi lima percobaan per menit per IP.

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/admin/dashboard` | Ringkasan produk, order, item terjual, dan lima order terbaru. |
| GET, POST | `/api/admin/products` | Daftar berpaginasi dan tambah produk. Daftar menerima `search`, `category`, `page`, `per_page`. |
| GET, PUT/PATCH, DELETE | `/api/admin/products/{id}` | Detail, ubah, dan hapus produk. |
| GET | `/api/admin/orders` | Daftar order berpaginasi. |
| GET | `/api/admin/orders/{id}` | Detail order dan snapshot item. |
| GET | `/api/admin/me` | Identitas token saat ini. |
| POST | `/api/admin/logout` | Cabut token yang sedang digunakan. |

Endpoint admin membutuhkan token valid dan role `admin`. API menggunakan HTTP 401 untuk autentikasi yang tidak valid, 403 untuk role yang tidak diizinkan, dan 404 untuk resource yang tidak ditemukan.

## Batasan Saat Ini

- Tidak ada payment gateway, akun customer, alamat pengiriman, atau status pemenuhan order.
- Halaman sukses menyimpan detail order terakhir di browser; tidak ada halaman customer untuk mencari riwayat order.
- Gambar produk memakai URL Unsplash, dan font Inter dimuat dari Google Fonts sehingga memerlukan akses internet.
- Kredensial admin seeder adalah untuk development. Ganti sebelum penggunaan di lingkungan bersama atau production.
- Belum ada frontend unit test atau browser automation; build dan lint tidak menggantikan pengujian interaksi manual.