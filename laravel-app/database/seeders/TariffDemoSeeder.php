<?php

namespace Database\Seeders;

use App\Models\Tariff;
use Illuminate\Database\Seeder;

class TariffDemoSeeder extends Seeder
{
    public function run(): void
    {
        $tariffs = [
            [
                'nom' => 'Standard Borne publique',
                'description' => 'Tarif classique pour recharge rapide en ville, adapté aux utilisateurs réguliers.',
                'prix_kwh' => 0.3200,
                'prix_minute' => 0.0450,
                'frais_demarrage' => 1.20,
                'devise' => 'TND',
                'actif' => true,
            ],
            [
                'nom' => 'Premium Fast Charge',
                'description' => 'Accès prioritaire avec vitesse de charge supérieure et suivi en temps réel.',
                'prix_kwh' => 0.4200,
                'prix_minute' => 0.0600,
                'frais_demarrage' => 1.80,
                'devise' => 'TND',
                'actif' => true,
            ],
            [
                'nom' => 'Nuit Off Peak',
                'description' => 'Tarif réduit pour les sessions de recharge nocturnes entre 22h et 6h.',
                'prix_kwh' => 0.2100,
                'prix_minute' => 0.0250,
                'frais_demarrage' => 0.90,
                'devise' => 'TND',
                'actif' => true,
            ],
            [
                'nom' => 'Entreprise & flotte',
                'description' => 'Tarif dédié aux parkings d’entreprise et aux flottes de véhicules électriques.',
                'prix_kwh' => 0.2800,
                'prix_minute' => 0.0350,
                'frais_demarrage' => 1.10,
                'devise' => 'TND',
                'actif' => true,
            ],
        ];

        foreach ($tariffs as $tariff) {
            Tariff::updateOrCreate(
                ['nom' => $tariff['nom']],
                $tariff
            );
        }
    }
}
