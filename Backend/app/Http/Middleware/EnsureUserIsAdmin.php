<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Hanya user dengan role admin yang boleh lewat.
 *
 * Interface AuthenticatesRequests (penanda kosong) membuat Laravel menjalankan
 * middleware ini sebelum route model binding. Tanpanya, customer yang membuka
 * /api/admin/products/999 akan mendapat 404 padahal seharusnya 403.
 */
class EnsureUserIsAdmin implements AuthenticatesRequests
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->isAdmin()) {
            return response()->json(['message' => 'This action is unauthorized.'], 403);
        }

        return $next($request);
    }
}
