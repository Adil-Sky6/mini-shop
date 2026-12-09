<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrderTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Semua endpoint admin butuh login sebagai admin
        Sanctum::actingAs(User::factory()->admin()->create());
    }

    private function placeOrder(Product $product, int $quantity): int
    {
        return $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => $quantity]],
        ])->assertCreated()->json('data.id');
    }

    public function test_dashboard_shows_real_numbers(): void
    {
        $product = Product::factory()->create(['price' => 10000, 'stock' => 20]);
        Product::factory()->count(2)->create();

        $this->placeOrder($product, 2);
        $this->placeOrder($product, 3);

        $this->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total_products', 3)
            ->assertJsonPath('data.total_orders', 2)
            ->assertJsonPath('data.total_items_sold', 5)
            ->assertJsonCount(2, 'data.recent_orders');
    }

    public function test_admin_can_list_orders(): void
    {
        $product = Product::factory()->create(['price' => 10000, 'stock' => 20]);
        $this->placeOrder($product, 2);

        $this->getJson('/api/admin/orders')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.total_items', 2)
            ->assertJsonStructure(['data' => [['id', 'order_number', 'total_items', 'total_price', 'created_at']]]);
    }

    public function test_admin_can_view_order_detail(): void
    {
        $product = Product::factory()->create(['name' => 'Mouse', 'price' => 25000, 'stock' => 20]);
        $orderId = $this->placeOrder($product, 4);

        $this->getJson("/api/admin/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.items.0.product_name', 'Mouse')
            ->assertJsonPath('data.items.0.quantity', 4)
            ->assertJsonPath('data.total_items', 4);
    }

    public function test_it_returns_404_for_invalid_order_id(): void
    {
        $this->getJson('/api/admin/orders/9999')->assertNotFound();
    }
}
