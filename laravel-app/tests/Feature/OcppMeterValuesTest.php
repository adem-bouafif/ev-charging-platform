<?php

namespace Tests\Feature;

use App\Models\ChargePoint;
use App\Models\ChargingSession;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OcppMeterValuesTest extends TestCase
{
    use RefreshDatabase;

    public function test_meter_values_store_the_latest_value_for_the_active_session(): void
    {
        config(['services.ocpp.internal_token' => 'test-token']);

        $chargePoint = ChargePoint::create([
            'nom' => 'Borne Test',
            'reference' => 'CP-TEST-001',
            'numero_serie' => 'SER-001',
            'modele' => 'Model X',
            'fabricant' => 'ACME',
            'version_ocpp' => '1.6',
            'nombre_connecteurs' => 1,
            'puissance' => 22,
            'etat' => 'Disponible',
        ]);

        $session = ChargingSession::create([
            'charge_point_id' => $chargePoint->id,
            'transaction_id' => 123456,
            'connector_id' => 1,
            'id_tag' => 'BADGE-TEST-002',
            'meter_start' => 1000,
            'statut' => 'en_cours',
            'debut_charge' => now(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer test-token',
        ])->postJson('/api/internal/ocpp/meter-values', [
            'chargePointId' => 'CP-TEST-001',
            'transactionId' => 123456,
            'meterValue' => [[
                'timestamp' => now()->toISOString(),
                'sampledValue' => [[
                    'value' => '3150',
                    'unit' => 'Wh',
                    'measurand' => 'Energy.Active.Import.Register',
                ]],
            ]],
        ]);

        $response->assertOk();
        $this->assertSame(3150, $session->fresh()->last_meter_value);
    }
}
