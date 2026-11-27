<?php

namespace Database\Seeders;

use App\Models\ChargePoint;
use App\Models\ChargingSession;
use App\Models\RfidBadge;
use Illuminate\Database\Seeder;

class ChargingSessionDemoSeeder extends Seeder
{
    public function run(): void
    {
        $chargePoints = ChargePoint::query()->limit(8)->get();
        $badges = RfidBadge::query()->where('actif', true)->pluck('code')->all();

        if ($chargePoints->isEmpty()) {
            return;
        }

        $sessions = [
            ['transaction_id' => 10001, 'charge_point_id' => $chargePoints[0]->id, 'connector_id' => 1, 'id_tag' => $badges[0] ?? 'BADGE-CLIENT-01', 'meter_start' => 12000, 'meter_stop' => 23480, 'statut' => 'terminee', 'debut_charge' => now()->subHours(3), 'fin_charge' => now()->subHours(1)],
            ['transaction_id' => 10002, 'charge_point_id' => $chargePoints[1]->id, 'connector_id' => 2, 'id_tag' => $badges[1] ?? 'BADGE-CLIENT-02', 'meter_start' => 15000, 'meter_stop' => 28990, 'statut' => 'terminee', 'debut_charge' => now()->subDay(), 'fin_charge' => now()->subDay()->addHours(2)],
            ['transaction_id' => 10003, 'charge_point_id' => $chargePoints[2]->id, 'connector_id' => 1, 'id_tag' => $badges[2] ?? 'BADGE-CLIENT-03', 'meter_start' => 5400, 'meter_stop' => 16750, 'statut' => 'terminee', 'debut_charge' => now()->subHours(5), 'fin_charge' => now()->subHours(3)],
            ['transaction_id' => 10004, 'charge_point_id' => $chargePoints[3]->id, 'connector_id' => 2, 'id_tag' => $badges[3] ?? 'BADGE-CLIENT-04', 'meter_start' => 43000, 'meter_stop' => 50800, 'statut' => 'terminee', 'debut_charge' => now()->subHours(8), 'fin_charge' => now()->subHours(6)],
            ['transaction_id' => 10005, 'charge_point_id' => $chargePoints[4]->id, 'connector_id' => 1, 'id_tag' => $badges[4] ?? 'BADGE-CLIENT-05', 'meter_start' => 9000, 'meter_stop' => 16300, 'statut' => 'terminee', 'debut_charge' => now()->subHours(2), 'fin_charge' => now()->subHours(1)->addMinutes(20)],
            ['transaction_id' => 10006, 'charge_point_id' => $chargePoints[5]->id, 'connector_id' => 2, 'id_tag' => $badges[5] ?? 'BADGE-CLIENT-06', 'meter_start' => 7600, 'meter_stop' => 13500, 'statut' => 'terminee', 'debut_charge' => now()->subHours(12), 'fin_charge' => now()->subHours(10)],
            ['transaction_id' => 10007, 'charge_point_id' => $chargePoints[6]->id, 'connector_id' => 1, 'id_tag' => $badges[0] ?? 'BADGE-CLIENT-01', 'meter_start' => 26000, 'meter_stop' => null, 'statut' => 'en_cours', 'debut_charge' => now()->subMinutes(45), 'fin_charge' => null],
            ['transaction_id' => 10008, 'charge_point_id' => $chargePoints[7]->id, 'connector_id' => 2, 'id_tag' => $badges[1] ?? 'BADGE-CLIENT-02', 'meter_start' => 48100, 'meter_stop' => 52350, 'statut' => 'terminee', 'debut_charge' => now()->subHours(4), 'fin_charge' => now()->subHours(2)->addMinutes(30)],
        ];

        foreach ($sessions as $session) {
            ChargingSession::updateOrCreate(
                ['transaction_id' => $session['transaction_id']],
                [
                    'charge_point_id' => $session['charge_point_id'],
                    'connector_id' => $session['connector_id'],
                    'id_tag' => $session['id_tag'],
                    'meter_start' => $session['meter_start'],
                    'meter_stop' => $session['meter_stop'],
                    'last_meter_value' => $session['meter_stop'] ?? $session['meter_start'] + 5000,
                    'statut' => $session['statut'],
                    'debut_charge' => $session['debut_charge'],
                    'fin_charge' => $session['fin_charge'],
                ]
            );
        }
    }
}
