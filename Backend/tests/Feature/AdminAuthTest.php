<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Database\Seeders\AdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class AdminAuthTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-pass-123';

    private function createAdmin(): User
    {
        return User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => self::PASSWORD,
        ]);
    }

    private function loginToken(bool $remember = false): string
    {
        $this->createAdmin();

        return $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => self::PASSWORD,
            'remember' => $remember,
        ])->assertOk()->json('data.token');
    }

    private function adminEndpoints(): array
    {
        $product = Product::factory()->create();

        return [
            ['getJson', '/api/admin/dashboard'],
            ['getJson', '/api/admin/products'],
            ['postJson', '/api/admin/products'],
            ['getJson', "/api/admin/products/{$product->id}"],
            ['putJson', "/api/admin/products/{$product->id}"],
            ['deleteJson', "/api/admin/products/{$product->id}"],
            ['getJson', '/api/admin/products/9999'],
            ['getJson', '/api/admin/orders'],
            ['getJson', '/api/admin/orders/9999'],
        ];
    }

    public function test_admin_can_login_and_receives_token(): void
    {
        $this->createAdmin();

        $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => self::PASSWORD,
        ])
            ->assertOk()
            ->assertJsonStructure(['data' => ['user' => ['id', 'name', 'email', 'role'], 'token', 'token_type', 'expires_at']])
            ->assertJsonPath('data.user.email', 'admin@example.com')
            ->assertJsonPath('data.user.role', 'admin')
            ->assertJsonMissingPath('data.user.password');

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_login_rejects_wrong_password(): void
    {
        $this->createAdmin();

        $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => 'wrong-password',
        ])
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Invalid email or password.');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_rejects_unknown_email(): void
    {
        $this->postJson('/api/admin/login', [
            'email' => 'nobody@example.com',
            'password' => self::PASSWORD,
        ])->assertUnauthorized();
    }

    public function test_customer_cannot_login_to_admin_panel(): void
    {
        User::factory()->create(['email' => 'customer@example.com', 'password' => self::PASSWORD]);

        $this->postJson('/api/admin/login', [
            'email' => 'customer@example.com',
            'password' => self::PASSWORD,
        ])->assertUnauthorized();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_validates_input(): void
    {
        $this->postJson('/api/admin/login', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);

        $this->postJson('/api/admin/login', ['email' => 'bukan-email', 'password' => 'x'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_is_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/admin/login', [
                'email' => 'admin@example.com',
                'password' => 'wrong-password',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => 'wrong-password',
        ])->assertStatus(429);
    }

    public function test_remember_me_gives_longer_token_lifetime(): void
    {
        $this->loginToken(remember: false);
        $shortLived = PersonalAccessToken::latest('id')->first();

        $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => self::PASSWORD,
            'remember' => true,
        ])->assertOk();
        $longLived = PersonalAccessToken::latest('id')->first();

        $this->assertTrue($shortLived->expires_at->lt(now()->addDay()));
        $this->assertTrue($longLived->expires_at->gt(now()->addDays(2)));
    }

    public function test_me_returns_current_admin(): void
    {
        $token = $this->loginToken();

        $this->withToken($token)->getJson('/api/admin/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@example.com')
            ->assertJsonPath('data.role', 'admin');
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_logout_deletes_token_in_database(): void
    {
        $token = $this->loginToken();

        $this->withToken($token)->postJson('/api/admin/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 0);

        // Guard menyimpan user dari request sebelumnya, reset supaya token benar-benar dicek ulang
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_expired_token_is_rejected(): void
    {
        $token = $this->loginToken();
        PersonalAccessToken::query()->update(['expires_at' => now()->subMinute()]);

        $this->withToken($token)->getJson('/api/admin/me')->assertUnauthorized();
    }

    public function test_admin_endpoints_reject_guests(): void
    {
        foreach ($this->adminEndpoints() as [$method, $uri]) {
            $this->{$method}($uri)->assertUnauthorized();
        }
    }

    public function test_admin_endpoints_reject_customers(): void
    {
        $customer = User::factory()->create();
        $token = $customer->createToken('customer-token')->plainTextToken;

        foreach ($this->adminEndpoints() as [$method, $uri]) {
            // Termasuk id yang tidak ada: harus 403, bukan 404
            $this->withToken($token)->{$method}($uri)->assertForbidden();
        }
    }

    public function test_admin_can_access_admin_endpoints_with_token(): void
    {
        $token = $this->loginToken();

        $this->withToken($token)->getJson('/api/admin/dashboard')->assertOk();
        $this->withToken($token)->getJson('/api/admin/products')->assertOk();
        $this->withToken($token)->getJson('/api/admin/orders')->assertOk();
    }

    public function test_public_endpoints_stay_open_without_login(): void
    {
        $product = Product::factory()->create(['stock' => 5]);

        $this->getJson('/api/products')->assertOk();
        $this->getJson("/api/products/{$product->id}")->assertOk();
        $this->getJson('/api/categories')->assertOk();
        $this->postJson('/api/orders', [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertCreated();
    }

    public function test_seeder_creates_admin_with_hashed_password(): void
    {
        $this->seed(AdminSeeder::class);
        $this->seed(AdminSeeder::class);

        $admin = User::where('role', User::ROLE_ADMIN)->sole();
        $plainPassword = env('ADMIN_PASSWORD', 'Admin@12345');

        $this->assertNotSame($plainPassword, $admin->getAuthPassword());
        $this->assertTrue(Hash::check($plainPassword, $admin->getAuthPassword()));
    }
}
