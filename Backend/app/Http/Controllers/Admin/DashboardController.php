<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    private const RECENT_ORDERS_LIMIT = 5;

    public function __invoke(): JsonResponse
    {
        $recentOrders = Order::withSum('items', 'quantity')
            ->latest('id')
            ->limit(self::RECENT_ORDERS_LIMIT)
            ->get();

        return response()->json([
            'data' => [
                'total_products' => Product::count(),
                'total_orders' => Order::count(),
                'total_items_sold' => (int) OrderItem::sum('quantity'),
                'recent_orders' => OrderResource::collection($recentOrders)->resolve(),
            ],
        ]);
    }
}
