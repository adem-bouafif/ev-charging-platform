<?php

namespace Tests\Feature;

use App\Models\ChargePoint;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChargePointConnectorApiTest extends TestCase
{
    use RefreshDatabase;

    protected function authenticateAdmin(): User
    {
        $this->seed(RolePermissionSeeder::class);

        $role = Role::where('nom', 'Admin')->firstOrFail();
        $user = User::create([
            'name' => 'Admin Test',
            'email' => 'admin.connector@test.com',
            'password' => bcrypt('password123'),
            'role_id' => $role->id,
        ]);

        $token = auth('api')->login($user);

        return $user;
    }

    public function test_admin_can_create_and_list_connectors_for_charge_point(): void
    {
        $admin = $this->authenticateAdmin();
        $token = auth('api')->tokenById($admin->id);

        $chargePoint = ChargePoint::create([
            'nom' => 'Borne Test',
            'reference' => 'CP-CONN-001',
            'numero_serie' => 'SER-CONN-001',
            'modele' => 'Model X',
            'fabricant' => 'ACME',
            'version_ocpp' => '1.6',
            'nombre_connecteurs' => 1,
            'puissance' => 22,
            'etat' => 'Disponible',
        ]);

        $firstResponse = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/charge-points/' . $chargePoint->id . '/connectors', [
            'numero' => 1,
            'type' => 'Type2',
            'puissance_nominale_kw' => 22,
            'etat' => 'Disponible',
        ]);

        $firstResponse->assertCreated()
            ->assertJsonPath('charge_point_id', $chargePoint->id)
            ->assertJsonPath('numero', 1);

        $secondResponse = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->postJson('/api/charge-points/' . $chargePoint->id . '/connectors', [
            'numero' => 2,
            'type' => 'CCS',
            'puissance_nominale_kw' => 22,
            'etat' => 'Disponible',
        ]);

        $secondResponse->assertCreated()
            ->assertJsonPath('charge_point_id', $chargePoint->id)
            ->assertJsonPath('numero', 2);

        $this->assertDatabaseHas('charge_point_connectors', [
            'charge_point_id' => $chargePoint->id,
            'numero' => 2,
            'type' => 'CCS',
        ]);

        $this->assertSame(2, $chargePoint->fresh()->nombre_connecteurs);

        $listResponse = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->getJson('/api/charge-points/' . $chargePoint->id . '/connectors');

        $listResponse->assertOk()
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'charge_point_id',
                    'numero',
                    'type',
                    'etat',
                    'puissance_nominale_kw',
                ],
            ]);
    }
}
