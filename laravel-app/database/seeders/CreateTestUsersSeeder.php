<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;

class CreateTestUsersSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('nom', 'Admin')->first();
        $exploitantRole = Role::where('nom', 'Exploitant')->first();
        
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'password' => 'password',
                'role_id' => $adminRole->id,
            ]
        );

        User::updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => 'password',
                'role_id' => $exploitantRole->id,
            ]
        );
    }
}
