<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdminLoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AdminAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function __construct(private AdminAuthService $authService)
    {
    }

    public function login(AdminLoginRequest $request): JsonResponse
    {
        $result = $this->authService->login(
            $request->validated('email'),
            $request->validated('password'),
            $request->boolean('remember'),
        );

        if ($result === null) {
            return response()->json(['message' => 'Invalid email or password.'], 401);
        }

        return response()->json([
            'data' => [
                'user' => (new UserResource($result['user']))->resolve(),
                'token' => $result['token']->plainTextToken,
                'token_type' => 'Bearer',
                'expires_at' => $result['expires_at']->toIso8601String(),
            ],
        ]);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    // Hapus token yang dipakai request ini, token lain milik admin tetap berlaku
    public function logout(Request $request): Response
    {
        $token = $request->user()->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->noContent();
    }
}
