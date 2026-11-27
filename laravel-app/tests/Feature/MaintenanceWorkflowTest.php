<?php

namespace Tests\Feature;

use App\Models\ChargePoint;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MaintenanceWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_user_with_maintenance_permission_can_create_and_resolve_a_maintenance_task(): void
    {
        config(['services.ocpp.internal_token' => 'test-token']);

        $chargePoint = ChargePoint::create([
            'nom' => 'Borne maintenance',
            'reference' => 'CP-MAINT-001',
            'numero_serie' => 'SER-MAINT-001',
            'modele' => 'Model X',
            'fabricant' => 'ACME',
            'version_ocpp' => '1.6',
            'nombre_connecteurs' => 1,
            'puissance' => 22,
            'etat' => 'Disponible',
        ]);

        $user = User::factory()->create();
        $user->role_id = \App\Models\Role::where('nom', 'Admin')->value('id');
        $user->save();

        $token = auth('api')->login($user);

        $createResponse = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/maintenance', [
            'charge_point_id' => $chargePoint->id,
            'titre' => 'Remplacement du relais',
            'description' => 'Relais HS sur le connecteur 1',
            'priorite' => 'Haute',
            'statut' => 'Ouverte',
        ]);

        $createResponse->assertCreated();
        $taskId = $createResponse->json('id');

        $this->assertDatabaseHas('maintenance_tasks', [
            'id' => $taskId,
            'titre' => 'Remplacement du relais',
        ]);

        $resolveResponse = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->patchJson('/api/maintenance/' . $taskId . '/resolve', [
            'statut' => 'Resolu',
            'description' => 'Relais remplacé et vérifié',
        ]);

        $resolveResponse->assertOk();
        $this->assertDatabaseHas('maintenance_tasks', [
            'id' => $taskId,
            'statut' => 'Resolu',
        ]);
    }
}
