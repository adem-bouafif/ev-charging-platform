<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);
        $this->call(RfidBadgeSeeder::class);
        $this->call(TariffDemoSeeder::class);
        $this->call(ChargePointDemoSeeder::class);

        $tariffs = \App\Models\Tariff::all();
        $chargePoints = \App\Models\ChargePoint::all();

        foreach ($chargePoints as $index => $cp) {
            $cp->tariff_id = $tariffs->count() > 0 ? $tariffs[$index % $tariffs->count()]->id : null;
            $cp->save();
        }

        $adminRole = \App\Models\Role::where('nom', 'Admin')->first();
        $exploitantRole = \App\Models\Role::where('nom', 'Exploitant')->first();

        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'password' => bcrypt('password'),
                'role_id' => $adminRole?->id,
            ]
        );

        User::updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => bcrypt('password'),
                'role_id' => $exploitantRole?->id,
            ]
        );

        $this->call(VehicleDemoSeeder::class);
        $this->call(ChargingSessionDemoSeeder::class);
        $this->call(PaymentDemoSeeder::class);
        $this->call(AlertDemoSeeder::class);
        $this->call(MaintenanceDemoSeeder::class);
        $this->call(FirmwareDemoSeeder::class);
    }
}
