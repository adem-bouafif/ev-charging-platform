<?php

namespace Database\Seeders;

use App\Models\Alert;
use App\Models\ChargePoint;
use Illuminate\Database\Seeder;

class AlertDemoSeeder extends Seeder
{
    public function run(): void
    {
        $chargePoints = ChargePoint::query()->limit(5)->get();

        $alerts = [
            ['type' => 'etat_defaut', 'etat_precedent' => 'Disponible', 'etat_nouveau' => 'Defaut', 'lue' => false],
            ['type' => 'etat_hors_service', 'etat_precedent' => 'Disponible', 'etat_nouveau' => 'HorsService', 'lue' => true],
            ['type' => 'deconnexion', 'etat_precedent' => 'Connectee', 'etat_nouveau' => 'Deconnectee', 'lue' => false],
            ['type' => 'etat_defaut', 'etat_precedent' => 'Disponible', 'etat_nouveau' => 'Defaut', 'lue' => true],
            ['type' => 'etat_hors_service', 'etat_precedent' => 'Disponible', 'etat_nouveau' => 'HorsService', 'lue' => false],
        ];

        foreach ($chargePoints as $index => $chargePoint) {
            $alert = $alerts[$index % count($alerts)];
            $message = Alert::messageFromEtat($chargePoint->nom, $alert['etat_nouveau']);

            Alert::firstOrCreate(
                [
                    'charge_point_id' => $chargePoint->id,
                    'type' => $alert['type'],
                    'message' => $message,
                ],
                [
                    'etat_precedent' => $alert['etat_precedent'],
                    'etat_nouveau' => $alert['etat_nouveau'],
                    'lue' => $alert['lue'],
                    'resolue_le' => $alert['lue'] ? now()->subHours(2) : null,
                ]
            );
        }
    }
}
