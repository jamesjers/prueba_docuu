<?php

namespace Tests\Feature;

use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test index returns paginated orders
     */
    public function test_index_returns_paginated_orders(): void
    {
        Order::factory(15)->create();

        $response = $this->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'client_name', 'description', 'status', 'delivery_date', 'created_at', 'updated_at']
                ],
                'meta' => ['current_page', 'per_page', 'total', 'last_page']
            ]);

        $this->assertCount(10, $response->json('data'));
    }

    /**
     * Test index with custom per_page parameter
     */
    public function test_index_respects_per_page_parameter(): void
    {
        Order::factory(15)->create();

        $response = $this->getJson('/api/orders?per_page=5');

        $response->assertStatus(200);
        $this->assertCount(5, $response->json('data'));
        $this->assertEquals(5, $response->json('meta.per_page'));
    }

    /**
     * Test store creates new order with valid data
     */
    public function test_store_creates_order_with_valid_data(): void
    {
        $orderData = [
            'client_name' => 'Test Company',
            'description' => 'Test order description',
            'status' => 'pending',
            'delivery_date' => now()->addDays(10)->format('Y-m-d'),
        ];

        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => ['id', 'client_name', 'description', 'status', 'delivery_date']
            ])
            ->assertJson([
                'data' => [
                    'client_name' => 'Test Company',
                    'description' => 'Test order description',
                    'status' => 'pending',
                ]
            ]);

        $this->assertDatabaseHas('orders', [
            'client_name' => 'Test Company',
            'status' => 'pending',
        ]);
    }

    /**
     * Test store validates required fields
     */
    public function test_store_validates_required_fields(): void
    {
        $response = $this->postJson('/api/orders', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['client_name', 'description', 'status', 'delivery_date']);
    }

    /**
     * Test store validates max lengths
     */
    public function test_store_validates_max_lengths(): void
    {
        $orderData = [
            'client_name' => str_repeat('a', 101), // 101 characters
            'description' => str_repeat('b', 501), // 501 characters
            'status' => 'pending',
            'delivery_date' => now()->addDays(10)->format('Y-m-d'),
        ];

        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['client_name', 'description']);
    }

    /**
     * Test store validates status values
     */
    public function test_store_validates_status_values(): void
    {
        $orderData = [
            'client_name' => 'Test Company',
            'description' => 'Test description',
            'status' => 'invalid_status',
            'delivery_date' => now()->addDays(10)->format('Y-m-d'),
        ];

        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['status']);
    }

    /**
     * Test store validates delivery date is today or future
     */
    public function test_store_validates_delivery_date_is_not_past(): void
    {
        $orderData = [
            'client_name' => 'Test Company',
            'description' => 'Test description',
            'status' => 'pending',
            'delivery_date' => now()->subDays(1)->format('Y-m-d'),
        ];

        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['delivery_date']);
    }

    /**
     * Test store accepts today as valid delivery date
     */
    public function test_store_accepts_today_as_valid_delivery_date(): void
    {
        $orderData = [
            'client_name' => 'Test Company',
            'description' => 'Test description',
            'status' => 'pending',
            'delivery_date' => now()->format('Y-m-d'),
        ];

        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(201);
    }

    /**
     * Test store validates unique client_name and delivery_date combination
     */
    public function test_store_validates_unique_client_name_and_delivery_date(): void
    {
        $orderData = [
            'client_name' => 'Duplicate Company',
            'description' => 'First order',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ];

        // Create first order
        Order::create($orderData);

        // Try to create duplicate
        $response = $this->postJson('/api/orders', $orderData);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['client_name']);
    }

    /**
     * Test show returns specific order
     */
    public function test_show_returns_specific_order(): void
    {
        $order = Order::create([
            'client_name' => 'Show Test Company',
            'description' => 'Show test description',
            'status' => 'in_progress',
            'delivery_date' => '2025-12-31',
        ]);

        $response = $this->getJson('/api/orders/' . $order->id);

        $response->assertStatus(200)
            ->assertJsonStructure(['data' => ['id', 'client_name', 'description', 'status', 'delivery_date']])
            ->assertJson([
                'data' => [
                    'id' => $order->id,
                    'client_name' => 'Show Test Company',
                ]
            ]);
    }

    /**
     * Test show returns 404 for non-existent order
     */
    public function test_show_returns_404_for_non_existent_order(): void
    {
        $response = $this->getJson('/api/orders/999');

        $response->assertStatus(404)
            ->assertJsonStructure(['errors']);
    }

    /**
     * Test update modifies existing order
     */
    public function test_update_modifies_existing_order(): void
    {
        $order = Order::create([
            'client_name' => 'Original Company',
            'description' => 'Original description',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);

        $response = $this->putJson('/api/orders/' . $order->id, [
            'status' => 'completed',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'status' => 'completed',
                ]
            ]);

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'completed',
        ]);
    }

    /**
     * Test update validates delivery date when provided
     */
    public function test_update_validates_delivery_date_when_provided(): void
    {
        $order = Order::create([
            'client_name' => 'Update Test',
            'description' => 'Description',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);

        $response = $this->putJson('/api/orders/' . $order->id, [
            'delivery_date' => now()->subDays(1)->format('Y-m-d'),
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['delivery_date']);
    }

    /**
     * Test update returns 404 for non-existent order
     */
    public function test_update_returns_404_for_non_existent_order(): void
    {
        $response = $this->putJson('/api/orders/999', [
            'status' => 'completed',
        ]);

        $response->assertStatus(404);
    }

    /**
     * Test destroy deletes existing order
     */
    public function test_destroy_deletes_existing_order(): void
    {
        $order = Order::create([
            'client_name' => 'Delete Test Company',
            'description' => 'Delete test description',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);

        $response = $this->deleteJson('/api/orders/' . $order->id);

        $response->assertStatus(204);
        $this->assertDatabaseMissing('orders', ['id' => $order->id]);
    }

    /**
     * Test destroy returns 404 for non-existent order
     */
    public function test_destroy_returns_404_for_non_existent_order(): void
    {
        $response = $this->deleteJson('/api/orders/999');

        $response->assertStatus(404);
    }

    /**
     * Test orders are ordered by created_at desc
     */
    public function test_orders_are_ordered_by_created_at_desc(): void
    {
        // Sleep between creates to ensure different timestamps
        $first = Order::create([
            'client_name' => 'First',
            'description' => 'First order',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);
        
        sleep(1);

        $second = Order::create([
            'client_name' => 'Second',
            'description' => 'Second order',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);
        
        sleep(1);

        $third = Order::create([
            'client_name' => 'Third',
            'description' => 'Third order',
            'status' => 'pending',
            'delivery_date' => '2025-12-25',
        ]);

        $response = $this->getJson('/api/orders');

        $orders = $response->json('data');
        $this->assertEquals('Third', $orders[0]['client_name']);
        $this->assertEquals('Second', $orders[1]['client_name']);
        $this->assertEquals('First', $orders[2]['client_name']);
    }

    /**
     * Test validation error format matches required specification
     */
    public function test_validation_error_format_matches_requirement(): void
    {
        $response = $this->postJson('/api/orders', []);

        $response->assertStatus(422)
            ->assertJsonStructure(['errors']);
        
        $errors = $response->json('errors');
        $this->assertIsArray($errors);
        $this->assertArrayHasKey('client_name', $errors);
        $this->assertIsArray($errors['client_name']);
        $this->assertCount(1, $errors['client_name']);
        $this->assertEquals('El nombre del cliente es obligatorio.', $errors['client_name'][0]);
    }

    /**
     * Test prevents duplicate client_name and delivery_date
     */
    public function test_prevents_duplicate_client_name_and_delivery_date(): void
    {
        // Create first order
        $order1 = Order::create([
            'client_name' => 'Test Client',
            'description' => 'First description',
            'status' => 'pending',
            'delivery_date' => '2025-12-20',
        ]);

        // Try to create duplicate
        $response = $this->postJson('/api/orders', [
            'client_name' => 'Test Client',
            'description' => 'Second description',
            'status' => 'pending',
            'delivery_date' => '2025-12-20',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['client_name']);
    }

    /**
     * Test list returns pagination metadata
     */
    public function test_list_returns_pagination_metadata(): void
    {
        Order::factory(25)->create();

        $response = $this->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data',
                'meta' => ['current_page', 'per_page', 'total', 'last_page']
            ]);

        $meta = $response->json('meta');
        $this->assertEquals(1, $meta['current_page']);
        $this->assertEquals(10, $meta['per_page']);
        $this->assertEquals(25, $meta['total']);
        $this->assertEquals(3, $meta['last_page']);
    }

    /**
     * Test handles errors and HTTP codes correctly
     */
    public function test_handles_errors_and_http_codes_correctly(): void
    {
        // Test 422 for validation errors
        $response = $this->postJson('/api/orders', [
            'client_name' => 'Test',
            // Missing required fields
        ]);
        $response->assertStatus(422);

        // Test 201 for successful creation
        $response = $this->postJson('/api/orders', [
            'client_name' => 'Success Test',
            'description' => 'Test description',
            'status' => 'pending',
            'delivery_date' => now()->addDays(10)->format('Y-m-d'),
        ]);
        $response->assertStatus(201);

        // Test 404 for not found
        $response = $this->getJson('/api/orders/99999');
        $response->assertStatus(404);

        // Test 204 for successful deletion
        $order = Order::create([
            'client_name' => 'To Delete',
            'description' => 'Delete me',
            'status' => 'pending',
            'delivery_date' => now()->addDays(5)->format('Y-m-d'),
        ]);
        $response = $this->deleteJson('/api/orders/' . $order->id);
        $response->assertStatus(204);
    }
}
