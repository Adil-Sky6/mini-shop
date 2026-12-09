<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

// Error bisnis saat checkout, dibalas sebagai 422 dengan format sama seperti validasi
class CheckoutException extends RuntimeException
{
    public static function productUnavailable(): self
    {
        return new self("Salah satu produk di keranjang sudah tidak tersedia. Hapus produk tersebut, lalu coba lagi.");
    }

    public static function insufficientStock(string $productName, int $available): self
    {
        return new self("Stok {$productName} tinggal {$available}. Sesuaikan jumlah di keranjang, lalu coba lagi.");
    }

    // Ini error yang diharapkan, jadi tidak perlu masuk laravel.log
    public function report(): bool
    {
        return false;
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'errors' => ['items' => [$this->getMessage()]],
        ], 422);
    }
}
