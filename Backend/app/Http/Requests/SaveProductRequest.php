<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// Dipakai untuk tambah dan edit produk karena aturannya sama
class SaveProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'image' => ['nullable', 'url', 'max:2048'],
            'stock' => ['required', 'integer', 'min:0', 'max:1000000'],
        ];
    }
}
