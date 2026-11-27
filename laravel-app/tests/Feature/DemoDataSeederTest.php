<?php

namespace Tests\Feature;

use App\Models\Alert;
use App\Models\ChargePoint;
use App\Models\ChargingSession;
use App\Models\FirmwareDeployment;
use App\Models\FirmwareUpdate;
use App\Models\MaintenanceTask;
use App\Models\Payment;
use App\Models\Tariff;
use App\Models\Vehicle;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seed_database_builds_realistic_demo_data_across_modules(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertGreaterThanOrEqual(12, ChargePoint::count());
        $this->assertGreaterThanOrEqual(4, Tariff::count());
        $this->assertGreaterThanOrEqual(6, Vehicle::count());
        $this->assertGreaterThanOrEqual(8, ChargingSession::count());
        $this->assertGreaterThanOrEqual(8, Payment::count());
        $this->assertGreaterThanOrEqual(5, Alert::count());
        $this->assertGreaterThanOrEqual(4, MaintenanceTask::count());
        $this->assertGreaterThanOrEqual(4, FirmwareUpdate::count());
        $this->assertGreaterThanOrEqual(4, FirmwareDeployment::count());
    }
}
