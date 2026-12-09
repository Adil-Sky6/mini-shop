<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminProductTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Semua endpoint admin butuh login sebagai admin
        Sanctum::actingAs(User::factory()->admin()->create());
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'category_id' => Category::factory()->create()->id,
            'name' => 'Lampu Belajar',
            'description' => 'Lampu meja LED.',
            'price' => 150000,
            'image' => 'https://example.com/lampu.jpg',
            'stock' => 10,
        ], $overrides);
    }

    public function test_admin_can_list_products(): void
    {
        Product::factory()->count(3)->create();

        $this->getJson('/api/admin/products')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_admin_can_create_product(): void
    {
        $this->postJson('/api/admin/products', $this->validPayload())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Lampu Belajar')
            ->assertJsonPath('data.slug', 'lampu-belajar');

        $this->assertDatabaseHas('products', ['name' => 'Lampu Belajar', 'stock' => 10]);
    }

    public function test_slug_stays_unique_for_same_name(): void
    {
        $payload = $this->validPayload();

        $this->postJson('/api/admin/products', $payload)->assertCreated();
        $this->postJson('/api/admin/products', $payload)
            ->assertCreated()
            ->assertJsonPath('data.slug', 'lampu-belajar-2');
    }

    public function test_create_product_validates_input(): void
    {
        $this->postJson('/api/admin/products', [
            'category_id' => 9999,
            'price' => -1,
            'stock' => -5,
            'image' => 'bukan-url',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id', 'name', 'price', 'stock', 'image']);
    }

    public function test_admin_can_view_product(): void
    {
        $product = Product::factory()->create();

        $this->getJson("/api/admin/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id);
    }

    public function test_admin_can_update_product(): void
    {
        $product = Product::factory()->create();

        $this->putJson(
            "/api/admin/products/{$product->id}",
            $this->validPayload(['name' => 'Nama Baru', 'price' => 99000, 'stock' => 4]),
        )
            ->assertOk()
            ->assertJsonPath('data.name', 'Nama Baru')
            ->assertJsonPath('data.slug', 'nama-baru');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 4]);
    }

    public function test_admin_can_delete_product(): void
    {
        $product = Product::factory()->create();

        $this->deleteJson("/api/admin/products/{$product->id}")->assertNoContent();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_deleting_product_keeps_order_history(): void
    {
        $product = Product::factory()->create(['name' => 'Produk Lama', 'price' => 50000, 'stock' => 5]);

        $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertCreated();

        $this->deleteJson("/api/admin/products/{$product->id}")->assertNoContent();

        $this->assertDatabaseHas('order_items', [
            'product_id' => null,
            'product_name' => 'Produk Lama',
            'quantity' => 2,
        ]);
    }

    public function test_it_returns_404_for_invalid_admin_product_id(): void
    {
        $this->getJson('/api/admin/products/9999')->assertNotFound();
        $this->deleteJson('/api/admin/products/9999')->assertNotFound();
    }
}
