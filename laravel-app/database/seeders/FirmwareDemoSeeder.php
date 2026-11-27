<?php

namespace Database\Seeders;

use App\Models\ChargePoint;
use App\Models\FirmwareDeployment;
use App\Models\FirmwareUpdate;
use Illuminate\Database\Seeder;

class FirmwareDemoSeeder extends Seeder
{
    public function run(): void
    {
        $updates = [
            ['version' => '2.5.1', 'description' => 'Optimisation du cœur de gestion réseau EV.', 'status' => 'Available', 'release_notes' => 'Correction des erreurs de heartbeat et amélioration du support OCPP 1.6J.', 'file_path' => '/firmware/evtunisia-2.5.1.bin', 'file_hash' => 'e0f123abc4567890', 'file_size' => 1048576],
            ['version' => '2.4.9', 'description' => 'Compatibilité renforcée pour les véhicules premium.', 'status' => 'Available', 'release_notes' => 'Amélioration de la synchronisation de charge et temps de réponse.', 'file_path' => '/firmware/evtunisia-2.4.9.bin', 'file_hash' => 'c84b9d0efc123456', 'file_size' => 983040],
            ['version' => '2.3.8', 'description' => 'Correctif de sécurité sur les connecteurs.', 'status' => 'Deprecated', 'release_notes' => 'Correctif minimum pour les installations anciennes.', 'file_path' => '/firmware/evtunisia-2.3.8.bin', 'file_hash' => '9a7d123f0cde9876', 'file_size' => 912384],
            ['version' => '2.6.0', 'description' => 'Nouvelle version stable de la stack de charge.', 'status' => 'Draft', 'release_notes' => 'Version de test encore non diffusée.', 'file_path' => '/firmware/evtunisia-2.6.0.bin', 'file_hash' => 'fd1e22abc9876543', 'file_size' => 1153433],
        ];

        foreach ($updates as $update) {
            FirmwareUpdate::updateOrCreate(
                ['version' => $update['version']],
                [
                    'description' => $update['description'],
                    'release_notes' => $update['release_notes'],
                    'file_path' => $update['file_path'],
                    'file_hash' => $update['file_hash'],
                    'file_size' => $update['file_size'],
                    'status' => $update['status'],
                    'released_at' => now()->subDays(rand(1, 40)),
                ]
            );
        }

        $chargePoints = ChargePoint::query()->limit(4)->get();
        $firmwareIds = FirmwareUpdate::query()->pluck('id')->all();

        foreach ($chargePoints as $index => $chargePoint) {
            $firmwareId = $firmwareIds[$index % count($firmwareIds)] ?? null;
            if (!$firmwareId) {
                continue;
            }

            FirmwareDeployment::firstOrCreate(
                ['charge_point_id' => $chargePoint->id, 'firmware_update_id' => $firmwareId],
                [
                    'status' => ['Pending', 'In Progress', 'Completed', 'Failed'][$index % 4],
                    'error_message' => $index === 3 ? 'Erreur de validation du SHA256 détectée.' : null,
                    'started_at' => now()->subHours($index + 1),
                    'completed_at' => $index % 2 === 0 ? now()->subHours($index) : null,
                ]
            );
        }
    }
}
