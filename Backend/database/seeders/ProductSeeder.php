<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    // Parameter ukuran gambar Unsplash
    private const IMAGE_PARAMS = '?auto=format&fit=crop&w=800&q=80';

    public function run(): void
    {
        $categoryIds = Category::pluck('id', 'slug');

        foreach ($this->products() as $item) {
            Product::updateOrCreate(
                ['slug' => Str::slug($item['name'])],
                [
                    'category_id' => $categoryIds[Str::slug($item['category'])],
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'image' => 'https://images.unsplash.com/' . $item['photo'] . self::IMAGE_PARAMS,
                    'stock' => $item['stock'],
                ],
            );
        }
    }

    private function products(): array
    {
        return [
            [
                'name' => 'Headphone Nirkabel Noise Cancelling',
                'category' => 'Elektronik',
                'price' => 1299000,
                'stock' => 25,
                'photo' => 'photo-1505740420928-5e560c06d30e',
                'description' => 'Headphone Bluetooth dengan peredam bising aktif, baterai tahan hingga 30 jam, dan bantalan telinga empuk untuk pemakaian lama.',
            ],
            [
                'name' => 'Keyboard Mekanik Compact 75%',
                'category' => 'Elektronik',
                'price' => 849000,
                'stock' => 12,
                'photo' => 'photo-1587829741301-dc798b83add3',
                'description' => 'Keyboard mekanik layout 75% dengan hot-swap switch, koneksi kabel dan Bluetooth, serta keycap PBT yang tahan lama.',
            ],
            [
                'name' => 'Jam Tangan Pintar Series 5',
                'category' => 'Elektronik',
                'price' => 1799000,
                'stock' => 8,
                'photo' => 'photo-1523275335684-37898b6baf30',
                'description' => 'Smartwatch dengan layar AMOLED, pemantau detak jantung, GPS bawaan, dan tahan air hingga 50 meter.',
            ],
            [
                'name' => 'Sneakers Lari Ringan',
                'category' => 'Fashion',
                'price' => 725000,
                'stock' => 30,
                'photo' => 'photo-1542291026-7eec264c27ff',
                'description' => 'Sepatu lari dengan upper mesh yang breathable dan sol empuk untuk jarak menengah maupun penggunaan harian.',
            ],
            [
                'name' => 'Ransel Kanvas Anti Air',
                'category' => 'Fashion',
                'price' => 389000,
                'stock' => 40,
                'photo' => 'photo-1553062407-98eeb64c6a62',
                'description' => 'Ransel kapasitas 20 liter dengan sekat laptop 15 inci, bahan kanvas berlapis anti air, dan tali bahu yang empuk.',
            ],
            [
                'name' => 'Mug Keramik Matte 350 ml',
                'category' => 'Peralatan Rumah',
                'price' => 85000,
                'stock' => 60,
                'photo' => 'photo-1514228742587-6b1558fcca3d',
                'description' => 'Mug keramik dengan finishing matte dan gagang nyaman. Aman untuk microwave dan mesin pencuci piring.',
            ],
            [
                'name' => 'Lampu Meja LED Minimalis',
                'category' => 'Peralatan Rumah',
                'price' => 249000,
                'stock' => 18,
                'photo' => 'photo-1507473885765-e6ed057f782c',
                'description' => 'Lampu meja LED dengan tiga tingkat kecerahan, lengan fleksibel, dan konsumsi daya rendah.',
            ],
            [
                'name' => 'Kacamata Hitam Polarized',
                'category' => 'Aksesori',
                'price' => 315000,
                'stock' => 22,
                'photo' => 'photo-1572635196237-14b3f281503f',
                'description' => 'Kacamata hitam dengan lensa polarized dan perlindungan UV400, frame ringan yang nyaman dipakai seharian.',
            ],
            [
                'name' => 'Dompet Kulit Slim',
                'category' => 'Aksesori',
                'price' => 275000,
                'stock' => 0,
                'photo' => 'photo-1627123424574-724758594e93',
                'description' => 'Dompet kulit asli model tipis dengan enam slot kartu dan satu kantong uang tunai.',
            ],
            [
                'name' => 'Botol Minum Stainless 750 ml',
                'category' => 'Aksesori',
                'price' => 159000,
                'stock' => 3,
                'photo' => 'photo-1602143407151-7111542de6e8',
                'description' => 'Botol minum stainless double wall, menjaga minuman tetap dingin 24 jam atau panas 12 jam.',
            ],
        ];
    }
}
