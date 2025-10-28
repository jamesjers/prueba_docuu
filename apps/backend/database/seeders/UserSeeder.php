<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear usuario admin
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@test.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        // Crear usuario operator
        User::create([
            'name' => 'Operator User',
            'email' => 'operator@test.com',
            'password' => Hash::make('password123'),
            'role' => 'operator',
        ]);

        // Crear usuario viewer
        User::create([
            'name' => 'Viewer User',
            'email' => 'viewer@test.com',
            'password' => Hash::make('password123'),
            'role' => 'viewer',
        ]);

        $this->command->info('Users created successfully!');
        $this->command->info('Admin: admin@test.com / password123');
        $this->command->info('Operator: operator@test.com / password123');
        $this->command->info('Viewer: viewer@test.com / password123');
    }
}
