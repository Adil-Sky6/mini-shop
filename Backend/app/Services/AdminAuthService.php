<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\NewAccessToken;

class AdminAuthService
{
    // Token "remember me" bertahan 30 hari, sesi biasa 8 jam
    private const REMEMBER_DAYS = 30;
    private const SESSION_HOURS = 8;

    /**
     * Cek kredensial admin dan buat token. Mengembalikan null kalau gagal.
     * Email tidak ditemukan, password salah, dan bukan admin diperlakukan sama
     * supaya tidak membocorkan akun mana yang ada.
     *
     * @return array{user: User, token: NewAccessToken, expires_at: \Carbon\CarbonInterface}|null
     */
    public function login(string $email, string $password, bool $remember): ?array
    {
        $user = User::where('email', $email)->first();

        // Tetap hitung hash saat user tidak ada agar waktu respons tidak membedakan
        $passwordMatches = Hash::check($password, $user?->password ?? Hash::make($password));

        if ($user === null || ! $passwordMatches || ! $user->isAdmin()) {
            return null;
        }

        $expiresAt = $remember ? now()->addDays(self::REMEMBER_DAYS) : now()->addHours(self::SESSION_HOURS);

        return [
            'user' => $user,
            'token' => $user->createToken('admin-panel', ['*'], $expiresAt),
            'expires_at' => $expiresAt,
        ];
    }
}
