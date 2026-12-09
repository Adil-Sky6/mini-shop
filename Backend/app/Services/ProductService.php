<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class ProductService
{
    // Daftar produk dengan search, filter kategori (slug), dan sorting
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $query = Product::query()
            ->with('category')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->when($filters['category'] ?? null, function (Builder $query, string $slug) {
                $query->whereHas('category', fn (Builder $category) => $category->where('slug', $slug));
            });

        $this->applySorting($query, $filters['sort'] ?? null);

        return $query->paginate($perPage);
    }

    public function create(array $data): Product
    {
        $data['slug'] = $this->makeUniqueSlug($data['name']);

        return Product::create($data)->load('category');
    }

    public function update(Product $product, array $data): Product
    {
        // Slug ikut berubah hanya kalau nama berubah
        if ($data['name'] !== $product->name) {
            $data['slug'] = $this->makeUniqueSlug($data['name'], $product->id);
        }

        $product->update($data);

        return $product->refresh()->load('category');
    }

    private function applySorting(Builder $query, ?string $sort): void
    {
        match ($sort) {
            'price_asc' => $query->orderBy('price')->orderBy('id'),
            'price_desc' => $query->orderByDesc('price')->orderBy('id'),
            default => $query->orderByDesc('id'),
        };
    }

    private function makeUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($name) ?: 'produk';
        $slug = $baseSlug;
        $counter = 2;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId): bool
    {
        return Product::query()
            ->where('slug', $slug)
            ->when($ignoreId, fn (Builder $query, int $id) => $query->where('id', '!=', $id))
            ->exists();
    }
}
