<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Ganti lewat .env (ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME) sebelum dipakai di luar development
        $email = env('ADMIN_EMAIL', 'admin@minishop.test');
        $password = env('ADMIN_PASSWORD', 'Admin@12345');
        $name = env('ADMIN_NAME', 'MiniShop Admin');

        $admin = User::firstOrNew(['email' => $email]);

        // Password di-hash otomatis oleh cast 'hashed' di model User
        $admin->forceFill([
            'name' => $name,
            'password' => $password,
            'role' => User::ROLE_ADMIN,
            'email_verified_at' => now(),
        ])->save();
    }
}
