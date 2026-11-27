<?php

namespace Database\Seeders;

use App\Models\ChargePoint;
use App\Models\MaintenanceTask;
use Illuminate\Database\Seeder;

class MaintenanceDemoSeeder extends Seeder
{
    public function run(): void
    {
        $chargePoints = ChargePoint::query()->limit(4)->get();

        $tasks = [
            ['titre' => 'Contrôle du relais', 'description' => 'Vérification du relais principal sur le connecteur 1.', 'priorite' => 'Haute', 'statut' => 'EnCours', 'assigned_to' => 'Equipe Sud'],
            ['titre' => 'Nettoyage du panneau solaire', 'description' => 'Poussière accumulée sur le panneau de ventilation.', 'priorite' => 'Moyenne', 'statut' => 'Ouverte', 'assigned_to' => 'Equipe Tunis'],
            ['titre' => 'Mise à jour logistique', 'description' => 'Inspection du câble et du support de fixation.', 'priorite' => 'Urgente', 'statut' => 'Resolu', 'assigned_to' => 'Equipe Maintenance'],
            ['titre' => 'Révision du lecteur RFID', 'description' => 'Lecture intermittente des badges sur le lecteur principal.', 'priorite' => 'Faible', 'statut' => 'Annulee', 'assigned_to' => 'Support client'],
        ];

        foreach ($chargePoints as $index => $chargePoint) {
            $task = $tasks[$index % count($tasks)];

            MaintenanceTask::firstOrCreate(
                ['charge_point_id' => $chargePoint->id, 'titre' => $task['titre']],
                [
                    'description' => $task['description'],
                    'priorite' => $task['priorite'],
                    'statut' => $task['statut'],
                    'date_echeance' => now()->addDays($index + 2),
                    'assigned_to' => $task['assigned_to'],
                ]
            );
        }
    }
}
