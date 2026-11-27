<?php

namespace Database\Seeders;

use App\Models\ChargePoint;
use Illuminate\Database\Seeder;

class ChargePointDemoSeeder extends Seeder
{
    public function run(): void
    {
        $regions = [
            [
                'region' => 'Tunis',
                'adresse' => 'Avenue Habib Bourguiba, Tunis',
                'latitude' => 36.8065,
                'longitude' => 10.1815,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Ariana',
                'adresse' => 'Route de La Soukra, Ariana',
                'latitude' => 36.8601,
                'longitude' => 10.1934,
                'etat' => 'HorsService',
                'puissance' => 11,
            ],
            [
                'region' => 'Sousse',
                'adresse' => 'Avenue du 14 Janvier, Sousse',
                'latitude' => 35.8256,
                'longitude' => 10.6084,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Monastir',
                'adresse' => 'Boulevard de la Liberté, Monastir',
                'latitude' => 35.7778,
                'longitude' => 10.8264,
                'etat' => 'HorsService',
                'puissance' => 11,
            ],
            [
                'region' => 'Sfax',
                'adresse' => 'Place de l’Indépendance, Sfax',
                'latitude' => 34.7406,
                'longitude' => 10.7603,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Nabeul',
                'adresse' => 'Avenue de la Corniche, Nabeul',
                'latitude' => 36.4561,
                'longitude' => 10.7287,
                'etat' => 'HorsService',
                'puissance' => 22,
            ],
            [
                'region' => 'Kairouan',
                'adresse' => 'Rue de la Médina, Kairouan',
                'latitude' => 35.6781,
                'longitude' => 10.0964,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Bizerte',
                'adresse' => 'Zone portuaire, Bizerte',
                'latitude' => 37.2744,
                'longitude' => 9.8739,
                'etat' => 'HorsService',
                'puissance' => 11,
            ],
            [
                'region' => 'Mahdia',
                'adresse' => 'Boulevard du 7 Novembre, Mahdia',
                'latitude' => 35.5047,
                'longitude' => 11.0456,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Gafsa',
                'adresse' => 'Place du 7 Novembre, Gafsa',
                'latitude' => 34.4250,
                'longitude' => 8.7842,
                'etat' => 'HorsService',
                'puissance' => 22,
            ],
            [
                'region' => 'Tozeur',
                'adresse' => 'Avenue de l’Environment, Tozeur',
                'latitude' => 33.9184,
                'longitude' => 8.1335,
                'etat' => 'Disponible',
                'puissance' => 22,
            ],
            [
                'region' => 'Kebili',
                'adresse' => 'Centre ville, Kebili',
                'latitude' => 33.7044,
                'longitude' => 8.9690,
                'etat' => 'HorsService',
                'puissance' => 11,
            ],
        ];

        foreach ($regions as $index => $data) {
            $reference = sprintf('TN-CP-%03d', $index + 1);
            $serial = sprintf('TN-SN-%03d', $index + 1);

            ChargePoint::updateOrCreate(
                ['reference' => $reference],
                [
                    'nom' => 'Station ' . $data['region'],
                    'reference' => $reference,
                    'numero_serie' => $serial,
                    'modele' => 'FastCharge Pro',
                    'fabricant' => 'EVTunisia',
                    'adresse' => $data['adresse'],
                    'latitude' => $data['latitude'],
                    'longitude' => $data['longitude'],
                    'version_firmware' => '2.4.1',
                    'version_ocpp' => '1.6',
                    'nombre_connecteurs' => 2,
                    'puissance' => $data['puissance'],
                    'etat' => $data['etat'],
                    'dernier_heartbeat' => now()->subMinutes($index % 3 === 0 ? 12 : 3),
                ]
            );
        }
    }
}
