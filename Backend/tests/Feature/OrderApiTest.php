<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_creates_order_and_reduces_stock(): void
    {
        $keyboard = Product::factory()->create(['price' => 100000, 'stock' => 10]);
        $mouse = Product::factory()->create(['price' => 50000, 'stock' => 5]);

        $response = $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $keyboard->id, 'quantity' => 2],
                ['product_id' => $mouse->id, 'quantity' => 1],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.total_items', 3)
            ->assertJsonCount(2, 'data.items');

        $this->assertEquals(250000, $response->json('data.total_price'));
        $this->assertStringStartsWith('MS-', $response->json('data.order_number'));
        $this->assertDatabaseCount('order_items', 2);
        $this->assertSame(8, $keyboard->fresh()->stock);
        $this->assertSame(4, $mouse->fresh()->stock);
    }

    public function test_checkout_saves_snapshot_of_name_and_price(): void
    {
        $product = Product::factory()->create(['name' => 'Headphone', 'price' => 100000, 'stock' => 5]);

        $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertCreated();

        $this->assertDatabaseHas('order_items', [
            'product_id' => $product->id,
            'product_name' => 'Headphone',
            'quantity' => 2,
        ]);
        $this->assertEquals(200000, Order::first()->items->first()->subtotal);
    }

    public function test_checkout_ignores_price_sent_by_frontend(): void
    {
        $product = Product::factory()->create(['price' => 100000, 'stock' => 5]);

        $response = $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 2, 'price' => 1]],
            'total_price' => 2,
        ])->assertCreated();

        $this->assertEquals(200000, $response->json('data.total_price'));
    }

    public function test_checkout_merges_duplicate_product_lines(): void
    {
        $product = Product::factory()->create(['price' => 10000, 'stock' => 10]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ])
            ->assertCreated()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.quantity', 5);

        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_checkout_fails_when_stock_is_insufficient(): void
    {
        $product = Product::factory()->create(['stock' => 2]);

        $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 3]],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items');

        $this->assertSame(2, $product->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_fails_when_merged_quantity_exceeds_stock(): void
    {
        $product = Product::factory()->create(['stock' => 4]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ])->assertUnprocessable();

        $this->assertSame(4, $product->fresh()->stock);
    }

    public function test_checkout_fails_for_out_of_stock_product(): void
    {
        $product = Product::factory()->create(['stock' => 0]);

        $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertUnprocessable();

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_rolls_back_everything_when_one_item_fails(): void
    {
        $available = Product::factory()->create(['stock' => 10]);
        $scarce = Product::factory()->create(['stock' => 1]);

        $this->postJson('/api/orders', [
            'items' => [
                ['product_id' => $available->id, 'quantity' => 2],
                ['product_id' => $scarce->id, 'quantity' => 5],
            ],
        ])->assertUnprocessable();

        $this->assertSame(10, $available->fresh()->stock);
        $this->assertSame(1, $scarce->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('order_items', 0);
    }

    public function test_checkout_fails_for_invalid_or_deleted_product_id(): void
    {
        $this->postJson('/api/orders', [
            'items' => [['product_id' => 9999, 'quantity' => 1]],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_validates_request_body(): void
    {
        $this->postJson('/api/orders', ['items' => []])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items');

        $this->postJson('/api/orders', [
            'items' => [['product_id' => 1, 'quantity' => 0]],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.quantity');
    }
}
