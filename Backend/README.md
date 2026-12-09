# MiniShop Backend

Backend ini adalah REST API Laravel untuk MiniShop. Panduan instalasi, konfigurasi database, seeder, endpoint, dan pengujian ada di [README proyek](../README.md).

Perintah utama dari direktori `Backend`:

```powershell
composer install
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
php artisan test
```

Pastikan `.env` sudah disiapkan dan database lokal tersedia sebelum migration. Kredensial admin seeder dapat diatur melalui `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`.