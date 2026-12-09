# MiniShop

E-commerce sederhana: React + TypeScript (frontend) dan Laravel 13 + MySQL (backend).
README lengkap dibuat di Phase 7. Untuk sekarang hanya langkah setup.

## Setup backend

Butuh PHP 8.3+, Composer, dan MySQL.

```bash
cd backend
composer create-project laravel/laravel .
php artisan install:api
```

Buat database `minishop` di MySQL, lalu ubah `backend/.env`:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minishop
DB_USERNAME=root
DB_PASSWORD=
```

Jalankan:

```bash
php artisan serve
```

Cek di browser: http://localhost:8000 (halaman Laravel tampil).

## Setup frontend

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:5173. Request ke `/api` diteruskan ke http://localhost:8000
lewat proxy Vite, jadi CORS tidak perlu diatur saat development.

Perintah lain: `npm run build`, `npm run lint`.
