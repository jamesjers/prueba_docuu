<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;
    protected $operator;
    protected $viewer;
    protected $adminToken;
    protected $operatorToken;
    protected $viewerToken;

    protected function setUp(): void
    {
        parent::setUp();

        // Create test users
        $this->admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@test.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        $this->operator = User::create([
            'name' => 'Operator User',
            'email' => 'operator@test.com',
            'password' => Hash::make('password123'),
            'role' => 'operator',
        ]);

        $this->viewer = User::create([
            'name' => 'Viewer User',
            'email' => 'viewer@test.com',
            'password' => Hash::make('password123'),
            'role' => 'viewer',
        ]);

        // Generate tokens
        $this->adminToken = auth('api')->login($this->admin);
        $this->operatorToken = auth('api')->login($this->operator);
        $this->viewerToken = auth('api')->login($this->viewer);
    }

    /**
     * Test creating order requires valid data
     */
    public function test_creating_order_requires_valid_data(): void
    {
        $response = $this->withHeader('Authorization', 'Bearer ' . $this->adminToken)
            ->postJson('/api/orders', [
                'title' => '',
                'quantity' => -1,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'quantity']);
    }

    /**
     * Test authenticated user can view their own order
     */
    public function test_authenticated_user_can_view_their_own_order(): void
    {
        $order = Order::create([
            'user_id' => $this->viewer->id,
            'title' => 'My Order',
            'quantity' => 10,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->viewerToken)
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'id' => $order->id,
                    'title' => 'My Order',
                ],
            ]);
    }

    /**
     * Test user cannot view another user's order
     */
    public function test_user_cannot_view_another_users_order(): void
    {
        $order = Order::create([
            'user_id' => $this->admin->id,
            'title' => 'Admin Order',
            'quantity' => 10,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->viewerToken)
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'message' => 'Unauthorized. You can only view your own orders.',
            ]);
    }

    /**
     * Test admin can view any order
     */
    public function test_admin_can_view_any_order(): void
    {
        $order = Order::create([
            'user_id' => $this->viewer->id,
            'title' => 'Viewer Order',
            'quantity' => 10,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->adminToken)
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(200);
    }

    /**
     * Test order not found returns 404
     */
    public function test_order_not_found_returns_404(): void
    {
        $response = $this->withHeader('Authorization', 'Bearer ' . $this->adminToken)
            ->getJson('/api/orders/999');

        $response->assertStatus(404)
            ->assertJson([
                'status' => 'error',
                'message' => 'Order not found',
            ]);
    }

    /**
     * Test admin can update any order
     */
    public function test_admin_can_update_any_order(): void
    {
        $order = Order::create([
            'user_id' => $this->viewer->id,
            'title' => 'Viewer Order',
            'quantity' => 5,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->adminToken)
            ->putJson('/api/orders/' . $order->id, [
                'status' => 'completed',
            ]);

        $response->assertStatus(200);
    }

    /**
     * Test authenticated user can delete their own order
     */
    public function test_authenticated_user_can_delete_their_own_order(): void
    {
        $order = Order::create([
            'user_id' => $this->viewer->id,
            'title' => 'To Delete',
            'quantity' => 5,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->viewerToken)
            ->deleteJson('/api/orders/' . $order->id);

        $response->assertStatus(204);

        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
    }

    /**
     * Test user cannot delete another user's order
     */
    public function test_user_cannot_delete_another_users_order(): void
    {
        $order = Order::create([
            'user_id' => $this->admin->id,
            'title' => 'Admin Order',
            'quantity' => 5,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->viewerToken)
            ->deleteJson('/api/orders/' . $order->id);

        $response->assertStatus(403);

        $this->assertDatabaseHas('orders', ['id' => $order->id]);
    }

    /**
     * Test admin can delete any order
     */
    public function test_admin_can_delete_any_order(): void
    {
        $order = Order::create([
            'user_id' => $this->viewer->id,
            'title' => 'To Delete',
            'quantity' => 5,
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $this->adminToken)
            ->deleteJson('/api/orders/' . $order->id);

        $response->assertStatus(204);

        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
    }
}
