<?php

namespace Database\Seeders;

use App\Models\ChargingSession;
use App\Models\Payment;
use Illuminate\Database\Seeder;

class PaymentDemoSeeder extends Seeder
{
    public function run(): void
    {
        $sessions = ChargingSession::query()->with('chargePoint.tariff')->get();

        foreach ($sessions as $index => $session) {
            $energyKwh = $session->meter_stop !== null
                ? max(1, round(($session->meter_stop - $session->meter_start) / 1000, 2))
                : 12.5;
            $durationMinutes = $session->fin_charge ? (int) $session->debut_charge->diffInMinutes($session->fin_charge) : 45;
            $tariff = $session->chargePoint?->tariff;
            $amount = $tariff
                ? round($tariff->calculateCost($energyKwh, $durationMinutes), 2)
                : round($energyKwh * 0.32 + 1.2, 2);

            $status = ['en_attente', 'paye', 'paye', 'annule'][$index % 4];
            $paidAt = $status === 'paye' ? now()->subHours(rand(1, 72)) : null;

            Payment::updateOrCreate(
                ['charging_session_id' => $session->id],
                [
                    'charge_point_id' => $session->charge_point_id,
                    'tariff_id' => $tariff?->id,
                    'id_tag' => $session->id_tag,
                    'energie_kwh' => $energyKwh,
                    'duree_minutes' => $durationMinutes,
                    'montant' => $amount,
                    'devise' => $tariff?->devise ?? 'TND',
                    'statut' => $status,
                    'paye_le' => $paidAt,
                ]
            );
        }
    }
}
