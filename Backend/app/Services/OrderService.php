<?php

namespace App\Services;

use App\Exceptions\CheckoutException;
use App\Models\Order;
use App\Models\Product;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    /**
     * Proses checkout. Harga selalu diambil dari database, bukan dari frontend.
     *
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     */
    public function checkout(array $items): Order
    {
        $lines = $this->mergeDuplicateItems($items);

        // Exception di dalam closure otomatis rollback seluruh transaksi
        return DB::transaction(function () use ($lines) {
            $products = $this->lockProducts(array_keys($lines));

            $this->assertStockAvailable($lines, $products);

            $order = $this->createOrder($lines, $products);
            $this->reduceStock($lines, $products);

            return $order->load('items');
        });
    }

    // Gabungkan baris dengan produk yang sama: [product_id => total quantity]
    private function mergeDuplicateItems(array $items): array
    {
        $lines = [];

        foreach ($items as $item) {
            $productId = (int) $item['product_id'];
            $lines[$productId] = ($lines[$productId] ?? 0) + (int) $item['quantity'];
        }

        return $lines;
    }

    // Kunci baris produk selama transaksi supaya stok tidak bisa dibeli dua kali
    private function lockProducts(array $productIds): Collection
    {
        return Product::query()
            ->whereIn('id', $productIds)
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');
    }

    private function assertStockAvailable(array $lines, Collection $products): void
    {
        foreach ($lines as $productId => $quantity) {
            $product = $products->get($productId);

            if ($product === null) {
                throw CheckoutException::productUnavailable($productId);
            }

            if ($product->stock < $quantity) {
                throw CheckoutException::insufficientStock($product->name, $product->stock);
            }
        }
    }

    private function createOrder(array $lines, Collection $products): Order
    {
        $total = BigDecimal::zero();
        $itemRows = [];

        foreach ($lines as $productId => $quantity) {
            $product = $products->get($productId);
            $subtotal = BigDecimal::of($product->price)->multipliedBy($quantity);
            $total = $total->plus($subtotal);

            // Snapshot nama dan harga saat order dibuat
            $itemRows[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'price' => $product->price,
                'quantity' => $quantity,
                'subtotal' => (string) $subtotal->toScale(2),
            ];
        }

        $order = Order::create([
            'order_number' => $this->generateOrderNumber(),
            'total_price' => (string) $total->toScale(2),
        ]);

        $order->items()->createMany($itemRows);

        return $order;
    }

    private function reduceStock(array $lines, Collection $products): void
    {
        foreach ($lines as $productId => $quantity) {
            $products->get($productId)->decrement('stock', $quantity);
        }
    }

    private function generateOrderNumber(): string
    {
        do {
            $orderNumber = 'MS-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (Order::where('order_number', $orderNumber)->exists());

        return $orderNumber;
    }
}
