<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_products_with_pagination(): void
    {
        Product::factory()->count(15)->create();

        $this->getJson('/api/products?per_page=10')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.total', 15);
    }

    public function test_it_shows_product_detail_with_category(): void
    {
        $product = Product::factory()->create(['name' => 'Keyboard Mekanik']);

        $this->getJson("/api/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonPath('data.name', 'Keyboard Mekanik')
            ->assertJsonPath('data.category.id', $product->category_id);
    }

    public function test_it_returns_404_for_invalid_product_id(): void
    {
        $this->getJson('/api/products/9999')->assertNotFound();
    }

    public function test_it_searches_products_by_name(): void
    {
        Product::factory()->create(['name' => 'Keyboard Mekanik']);
        Product::factory()->create(['name' => 'Mouse Nirkabel']);

        $this->getJson('/api/products?search=keyboard')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Keyboard Mekanik');
    }

    public function test_it_filters_products_by_category(): void
    {
        $fashion = Category::factory()->create(['slug' => 'fashion']);
        Product::factory()->count(2)->create(['category_id' => $fashion->id]);
        Product::factory()->count(3)->create();

        $this->getJson('/api/products?category=fashion')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_it_sorts_products_by_price(): void
    {
        Product::factory()->create(['price' => 300000]);
        Product::factory()->create(['price' => 100000]);
        Product::factory()->create(['price' => 200000]);

        $ascending = $this->getJson('/api/products?sort=price_asc')->json('data.*.price');
        $descending = $this->getJson('/api/products?sort=price_desc')->json('data.*.price');

        $this->assertEquals([100000, 200000, 300000], $ascending);
        $this->assertEquals([300000, 200000, 100000], $descending);
    }

    public function test_it_lists_categories(): void
    {
        Category::factory()->count(3)->create();

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }
}
