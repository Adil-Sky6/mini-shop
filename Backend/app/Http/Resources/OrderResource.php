<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            // Pakai hasil withSum kalau ada, supaya daftar order tidak memuat semua item
            'total_items' => (int) ($this->items_sum_quantity ?? $this->items->sum('quantity')),
            'total_price' => (float) $this->total_price,
            'created_at' => $this->created_at?->toIso8601String(),
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
