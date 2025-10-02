<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class AdminSeeder extends Seeder
{
    public function run()
    {
        // Create admin user
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            ['name' => 'Admin User', 'password' => bcrypt('password'), 'role' => 'admin']
        );

        // Create test customer user
        User::updateOrCreate(
            ['email' => 'customer@example.com'],
            ['name' => 'Test Customer', 'password' => bcrypt('password'), 'role' => 'customer']
        );

        echo "Admin and test customer users created successfully!\n";
        echo "Admin: admin@example.com / password\n";
        echo "Customer: customer@example.com / password\n";
    }
}
