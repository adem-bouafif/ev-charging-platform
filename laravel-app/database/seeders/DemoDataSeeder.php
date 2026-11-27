<?php

namespace Database\Seeders;

use App\Models\Alert;
use App\Models\ChargePoint;
use App\Models\ChargingSession;
use App\Models\FirmwareDeployment;
use App\Models\FirmwareUpdate;
use App\Models\MaintenanceTask;
use App\Models\Payment;
use App\Models\RfidBadge;
use App\Models\Tariff;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        // ── Users ──────────────────────────────────────────────────────────
        $roles = \App\Models\Role::pluck('id', 'nom');

        $usersData = [
            ['name' => 'Sami Trabelsi',    'email' => 'exploitant@evcharge.tn',    'role' => 'Exploitant'],
            ['name' => 'Nour Belhaj',      'email' => 'technicien@evcharge.tn',    'role' => 'Technicien'],
            ['name' => 'Ines Chaabane',    'email' => 'serviceclient@evcharge.tn', 'role' => 'ServiceClient'],
            ['name' => 'Mohamed Aziz',     'email' => 'client1@evcharge.tn',       'role' => 'Client'],
            ['name' => 'Rania Khelil',     'email' => 'client2@evcharge.tn',       'role' => 'Client'],
        ];

        $createdUsers = [];
        foreach ($usersData as $u) {
            $user = User::updateOrCreate(['email' => $u['email']], [
                'name'     => $u['name'],
                'password' => Hash::make('password123'),
                'role_id'  => $roles[$u['role']] ?? null,
            ]);
            $createdUsers[$u['email']] = $user;
        }

        // ── Tariffs ────────────────────────────────────────────────────────
        $tariffStandard = Tariff::updateOrCreate(['nom' => 'Tarif Standard AC'], [
            'description'     => 'Recharge standard courant alternatif — bornes urbaines',
            'prix_kwh'        => 0.1800,
            'prix_minute'     => 0.0000,
            'frais_demarrage' => 0.200,
            'devise'          => 'TND',
            'actif'           => true,
        ]);

        $tariffRapide = Tariff::updateOrCreate(['nom' => 'Tarif Charge Rapide DC'], [
            'description'     => 'Recharge rapide courant continu — autoroutes et centres commerciaux',
            'prix_kwh'        => 0.3200,
            'prix_minute'     => 0.0150,
            'frais_demarrage' => 0.500,
            'devise'          => 'TND',
            'actif'           => true,
        ]);

        $tariffNuit = Tariff::updateOrCreate(['nom' => 'Tarif Heures Creuses'], [
            'description'     => 'Tarif réduit entre 23h et 7h du matin',
            'prix_kwh'        => 0.1000,
            'prix_minute'     => 0.0000,
            'frais_demarrage' => 0.000,
            'devise'          => 'TND',
            'actif'           => true,
        ]);

        // ── Charge Points ──────────────────────────────────────────────────
        $chargePointsData = [
            [
                'nom' => 'Borne Lac 1 - Avenue Kheireddine Pacha',
                'reference' => 'TN-LAC-001',
                'numero_serie' => 'SN-TN-2024-001',
                'modele' => 'Wallbox Pulsar Plus',
                'fabricant' => 'Wallbox',
                'adresse' => 'Avenue Kheireddine Pacha, Les Berges du Lac, Tunis',
                'latitude' => 36.8325, 'longitude' => 10.2351,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 2, 'puissance' => 22,
                'etat' => 'Disponible', 'tariff_id' => $tariffStandard->id,
                'version_firmware' => '5.6.2',
            ],
            [
                'nom' => 'Borne Lac 1 - Centre Commercial Cité Jardins',
                'reference' => 'TN-LAC-002',
                'numero_serie' => 'SN-TN-2024-002',
                'modele' => 'ABB Terra AC Wallbox',
                'fabricant' => 'ABB',
                'adresse' => 'Centre Commercial Cité Jardins, Les Berges du Lac, Tunis',
                'latitude' => 36.8340, 'longitude' => 10.2380,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 2, 'puissance' => 22,
                'etat' => 'Occupee', 'tariff_id' => $tariffStandard->id,
                'version_firmware' => '5.6.2',
            ],
            [
                'nom' => 'Superchargeur Autoroute A1 - Aire de Grombalia',
                'reference' => 'TN-A1-GRB-001',
                'numero_serie' => 'SN-TN-2024-003',
                'modele' => 'ABB Terra 184',
                'fabricant' => 'ABB',
                'adresse' => 'Aire de service Grombalia, Autoroute A1, Grombalia 8030',
                'latitude' => 36.5980, 'longitude' => 10.5018,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 4, 'puissance' => 150,
                'etat' => 'Disponible', 'tariff_id' => $tariffRapide->id,
                'version_firmware' => '3.2.1',
            ],
            [
                'nom' => 'Borne Parking Tunisia Mall',
                'reference' => 'TN-TMALL-001',
                'numero_serie' => 'SN-TN-2024-004',
                'modele' => 'Schneider EVlink Pro AC',
                'fabricant' => 'Schneider Electric',
                'adresse' => 'Tunisia Mall, Les Berges du Lac 2, Tunis',
                'latitude' => 36.8420, 'longitude' => 10.2570,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 4, 'puissance' => 22,
                'etat' => 'Disponible', 'tariff_id' => $tariffStandard->id,
                'version_firmware' => '2.1.0',
            ],
            [
                'nom' => 'Borne Municipale Avenue Habib Bourguiba',
                'reference' => 'TN-AVB-001',
                'numero_serie' => 'SN-TN-2024-005',
                'modele' => 'Legrand Green Up',
                'fabricant' => 'Legrand',
                'adresse' => 'Avenue Habib Bourguiba, Centre-ville, Tunis 1000',
                'latitude' => 36.7987, 'longitude' => 10.1814,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 1, 'puissance' => 7.4,
                'etat' => 'HorsService', 'tariff_id' => null,
                'version_firmware' => '1.9.3',
            ],
            [
                'nom' => 'Borne Aéroport Tunis-Carthage - Parking P1',
                'reference' => 'TN-AITC-P1',
                'numero_serie' => 'SN-TN-2024-006',
                'modele' => 'Charge Amps Halo',
                'fabricant' => 'Charge Amps',
                'adresse' => 'Parking P1, Aéroport International Tunis-Carthage, Tunis 2035',
                'latitude' => 36.8510, 'longitude' => 10.2271,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 4, 'puissance' => 22,
                'etat' => 'Disponible', 'tariff_id' => $tariffStandard->id,
                'version_firmware' => '5.6.2',
            ],
            [
                'nom' => 'Superchargeur Sfax - Zone Industrielle',
                'reference' => 'TN-SFX-ZI-001',
                'numero_serie' => 'SN-TN-2024-007',
                'modele' => 'Tritium Veefil-RT',
                'fabricant' => 'Tritium',
                'adresse' => 'Zone Industrielle Sfax Sud, Route de Gabès, Sfax 3002',
                'latitude' => 34.7200, 'longitude' => 10.7621,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 2, 'puissance' => 150,
                'etat' => 'Disponible', 'tariff_id' => $tariffRapide->id,
                'version_firmware' => '6.1.0',
            ],
            [
                'nom' => 'Borne Hôtel Hasdrubal Prestige - Sousse',
                'reference' => 'TN-SOU-HSP-001',
                'numero_serie' => 'SN-TN-2024-008',
                'modele' => 'Wallbox Commander 2',
                'fabricant' => 'Wallbox',
                'adresse' => 'Boulevard du 14 Janvier, Port El Kantaoui, Sousse 4089',
                'latitude' => 35.9019, 'longitude' => 10.5842,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 2, 'puissance' => 22,
                'etat' => 'Occupee', 'tariff_id' => $tariffStandard->id,
                'version_firmware' => '5.6.2',
            ],
            [
                'nom' => 'Borne Parking Palmarium - La Marsa',
                'reference' => 'TN-MARS-PLM-001',
                'numero_serie' => 'SN-TN-2024-009',
                'modele' => 'Wallbox Pulsar Plus',
                'fabricant' => 'Wallbox',
                'adresse' => 'Centre Commercial Palmarium, Avenue de la Répulique, La Marsa 2070',
                'latitude' => 36.8780, 'longitude' => 10.3244,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 2, 'puissance' => 22,
                'etat' => 'Maintenance', 'tariff_id' => $tariffNuit->id,
                'version_firmware' => '4.0.1',
            ],
            [
                'nom' => 'Superchargeur Autoroute A3 - Aire de Enfida',
                'reference' => 'TN-A3-ENF-001',
                'numero_serie' => 'SN-TN-2024-010',
                'modele' => 'ABB Terra 184',
                'fabricant' => 'ABB',
                'adresse' => 'Aire de service Enfida, Autoroute A3, Enfida 4030',
                'latitude' => 36.1364, 'longitude' => 10.3731,
                'version_ocpp' => '1.6', 'nombre_connecteurs' => 4, 'puissance' => 150,
                'etat' => 'Disponible', 'tariff_id' => $tariffRapide->id,
                'version_firmware' => '3.2.1',
            ],
        ];

        $chargePoints = [];
        foreach ($chargePointsData as $cpData) {
            $cp = ChargePoint::updateOrCreate(
                ['reference' => $cpData['reference']],
                array_merge($cpData, ['dernier_heartbeat' => now()->subMinutes(rand(1, 20))])
            );
            $chargePoints[$cpData['reference']] = $cp;
        }

        // ── RFID Badges ────────────────────────────────────────────────────
        $badgesData = [
            ['code' => 'TN-RFID-SAM-001', 'libelle' => 'Badge Sami Trabelsi',      'actif' => true,  'user_id' => $createdUsers['exploitant@evcharge.tn']->id],
            ['code' => 'TN-RFID-NOU-002', 'libelle' => 'Badge Nour Belhaj',        'actif' => true,  'user_id' => $createdUsers['technicien@evcharge.tn']->id],
            ['code' => 'TN-RFID-MOH-003', 'libelle' => 'Badge Mohamed Aziz',       'actif' => true,  'user_id' => $createdUsers['client1@evcharge.tn']->id],
            ['code' => 'TN-RFID-RAN-004', 'libelle' => 'Badge Rania Khelil',       'actif' => true,  'user_id' => $createdUsers['client2@evcharge.tn']->id],
            ['code' => 'TN-FLEET-STB-01', 'libelle' => 'Flotte STB - Véhicule 01','actif' => true,  'user_id' => null],
            ['code' => 'TN-FLEET-STB-02', 'libelle' => 'Flotte STB - Véhicule 02','actif' => true,  'user_id' => null],
            ['code' => 'TN-FLEET-TUN-01', 'libelle' => 'Flotte Tunisair - VIP',    'actif' => true,  'user_id' => null],
            ['code' => 'TN-RFID-EXP-99',  'libelle' => 'Badge expiré - Test',      'actif' => true,  'user_id' => null, 'expire_le' => now()->subDays(5)],
            ['code' => 'TN-RFID-BLK-88',  'libelle' => 'Badge suspendu',           'actif' => false, 'user_id' => null],
        ];

        foreach ($badgesData as $badge) {
            RfidBadge::updateOrCreate(['code' => $badge['code']], $badge);
        }

        // ── Charging Sessions + Payments ───────────────────────────────────
        $sessionData = [
            ['cp' => 'TN-LAC-001',      'badge' => 'TN-RFID-MOH-003', 'minutes' => 85,  'wh' => 17200, 'tariff' => $tariffStandard],
            ['cp' => 'TN-A1-GRB-001',   'badge' => 'TN-FLEET-STB-01', 'minutes' => 35,  'wh' => 42000, 'tariff' => $tariffRapide],
            ['cp' => 'TN-SFX-ZI-001',   'badge' => 'TN-RFID-SAM-001', 'minutes' => 28,  'wh' => 55000, 'tariff' => $tariffRapide],
            ['cp' => 'TN-TMALL-001',     'badge' => 'TN-RFID-RAN-004', 'minutes' => 120, 'wh' => 11000, 'tariff' => $tariffStandard],
            ['cp' => 'TN-AITC-P1',      'badge' => 'TN-FLEET-TUN-01', 'minutes' => 360, 'wh' => 28000, 'tariff' => $tariffStandard],
            ['cp' => 'TN-LAC-002',      'badge' => 'TN-RFID-NOU-002', 'minutes' => 70,  'wh' => 9500,  'tariff' => $tariffStandard],
            ['cp' => 'TN-A3-ENF-001',   'badge' => 'TN-FLEET-STB-02', 'minutes' => 40,  'wh' => 58000, 'tariff' => $tariffRapide],
            ['cp' => 'TN-SOU-HSP-001',  'badge' => 'TN-RFID-RAN-004', 'minutes' => 180, 'wh' => 19500, 'tariff' => $tariffStandard],
            ['cp' => 'TN-LAC-001',      'badge' => 'TN-RFID-SAM-001', 'minutes' => 95,  'wh' => 16800, 'tariff' => $tariffStandard],
            ['cp' => 'TN-A1-GRB-001',   'badge' => 'TN-RFID-MOH-003', 'minutes' => 30,  'wh' => 38000, 'tariff' => $tariffRapide],
        ];

        foreach ($sessionData as $idx => $sd) {
            $cp = $chargePoints[$sd['cp']] ?? null;
            if (!$cp) continue;

            $debut = now()->subHours(rand(6, 500))->subMinutes(rand(0, 59));
            $fin   = (clone $debut)->addMinutes($sd['minutes']);
            $txId  = 2000000 + $idx * 211 + rand(1, 99);

            if (ChargingSession::where('transaction_id', $txId)->exists()) continue;

            $session = ChargingSession::create([
                'charge_point_id' => $cp->id,
                'transaction_id'  => $txId,
                'connector_id'    => 1,
                'id_tag'          => $sd['badge'],
                'meter_start'     => 0,
                'meter_stop'      => $sd['wh'],
                'statut'          => 'terminee',
                'debut_charge'    => $debut,
                'fin_charge'      => $fin,
            ]);

            $energyKwh = round($sd['wh'] / 1000, 3);
            $montant   = $sd['tariff']->calculateCost($energyKwh, $sd['minutes']);

            Payment::create([
                'charging_session_id' => $session->id,
                'charge_point_id'     => $cp->id,
                'tariff_id'           => $sd['tariff']->id,
                'id_tag'              => $sd['badge'],
                'energie_kwh'         => $energyKwh,
                'duree_minutes'       => $sd['minutes'],
                'montant'             => $montant,
                'devise'              => 'TND',
                'statut'              => $idx % 4 === 0 ? 'en_attente' : 'paye',
                'paye_le'             => $idx % 4 === 0 ? null : $fin->addMinutes(10),
            ]);
        }

        // Active session
        $cpLac2 = $chargePoints['TN-LAC-002'] ?? null;
        if ($cpLac2 && !ChargingSession::where('statut', 'en_cours')->exists()) {
            ChargingSession::create([
                'charge_point_id' => $cpLac2->id,
                'transaction_id'  => 9888001,
                'connector_id'    => 1,
                'id_tag'          => 'TN-RFID-MOH-003',
                'meter_start'     => 0,
                'meter_stop'      => null,
                'statut'          => 'en_cours',
                'debut_charge'    => now()->subMinutes(37),
                'fin_charge'      => null,
            ]);
        }

        // ── Alerts ────────────────────────────────────────────────────────
        $alertsData = [
            ['ref' => 'TN-AVB-001',     'etat' => 'HorsService', 'lue' => false, 'ago' => 3,  'resolue' => false],
            ['ref' => 'TN-MARS-PLM-001','etat' => 'Maintenance', 'lue' => false, 'ago' => 6,  'resolue' => false],
            ['ref' => 'TN-LAC-001',     'etat' => 'Defaut',      'lue' => true,  'ago' => 48, 'resolue' => true],
            ['ref' => 'TN-SFX-ZI-001',  'etat' => 'Deconnectee', 'lue' => true,  'ago' => 96, 'resolue' => true],
        ];

        foreach ($alertsData as $ad) {
            $cp = $chargePoints[$ad['ref']] ?? null;
            if (!$cp) continue;
            if (Alert::where('charge_point_id', $cp->id)->where('etat_nouveau', $ad['etat'])->exists()) continue;

            Alert::create([
                'charge_point_id' => $cp->id,
                'type'            => Alert::typeFromEtat($ad['etat']),
                'message'         => Alert::messageFromEtat($cp->nom, $ad['etat']),
                'etat_precedent'  => 'Disponible',
                'etat_nouveau'    => $ad['etat'],
                'lue'             => $ad['lue'],
                'resolue_le'      => $ad['resolue'] ? now()->subHours($ad['ago'] - 2) : null,
                'created_at'      => now()->subHours($ad['ago']),
                'updated_at'      => now()->subHours($ad['ago']),
            ]);
        }

        // ── Maintenance Tasks ──────────────────────────────────────────────
        $maintenanceData = [
            ['ref' => 'TN-AVB-001',      'titre' => 'Panne module de communication OCPP',          'prio' => 'Haute',   'statut' => 'EnCours',
             'desc' => 'La borne ne répond plus aux messages OCPP depuis 3 jours. Remplacement du module de communication prévu.'],
            ['ref' => 'TN-MARS-PLM-001', 'titre' => 'Mise à jour firmware v5.6.2',                 'prio' => 'Moyenne', 'statut' => 'Ouverte',
             'desc' => 'Planifier la mise à jour pendant la fermeture nocturne du centre commercial (23h-6h).'],
            ['ref' => 'TN-A1-GRB-001',   'titre' => 'Nettoyage et vérification connecteurs CCS',  'prio' => 'Faible',  'statut' => 'Resolu',
             'desc' => 'Légère oxydation détectée sur les contacts CCS lors de l\'inspection mensuelle. Nettoyage effectué.'],
            ['ref' => 'TN-LAC-002',      'titre' => 'Dysfonctionnement lecteur badge RFID',        'prio' => 'Haute',   'statut' => 'Ouverte',
             'desc' => 'Le lecteur RFID ne reconnaît plus les badges de type MIFARE Classic. Pièce de rechange commandée.'],
            ['ref' => 'TN-AITC-P1',      'titre' => 'Inspection annuelle réglementaire ANME',      'prio' => 'Haute',   'statut' => 'Resolu',
             'desc' => 'Contrôle annuel réglementaire ANME effectué. Conformité certifiée. Prochain contrôle prévu en août 2025.'],
            ['ref' => 'TN-SOU-HSP-001',  'titre' => 'Remplacement câble Type 2 dégradé',           'prio' => 'Urgente', 'statut' => 'EnCours',
             'desc' => 'Signalement client : câble de recharge avec gaine endommagée. Mise hors service préventive du connecteur 2. Câble commandé.'],
        ];

        foreach ($maintenanceData as $md) {
            $cp = $chargePoints[$md['ref']] ?? null;
            if (!$cp) continue;
            if (MaintenanceTask::where('charge_point_id', $cp->id)->where('titre', $md['titre'])->exists()) continue;

            MaintenanceTask::create([
                'charge_point_id' => $cp->id,
                'titre'           => $md['titre'],
                'description'     => $md['desc'],
                'priorite'        => $md['prio'],
                'statut'          => $md['statut'],
                'date_echeance'   => now()->addDays(rand(2, 21)),
                'assigned_to'     => 'Nour Belhaj',
            ]);
        }

        // ── Firmware ──────────────────────────────────────────────────────
        $fw1 = FirmwareUpdate::updateOrCreate(['version' => '5.6.2'], [
            'description'   => 'Version stable — certifiée ANME Tunisie',
            'release_notes' => "- Correction reconnexion WebSocket intermittente\n- Amélioration précision MeterValues (conformité facturation)\n- Support TLS 1.3 pour sécurisation communications\n- Optimisation consommation veille (-15%)",
            'file_path'     => '/firmware/ev-fw-5.6.2-tn.bin',
            'file_hash'     => 'sha256:tn2024a1b2c3d4e5f6',
            'file_size'     => 8523776,
            'status'        => 'Available',
            'released_at'   => now()->subMonths(3),
        ]);

        $fw2 = FirmwareUpdate::updateOrCreate(['version' => '5.5.1'], [
            'description'   => 'Version précédente — dépréciée',
            'release_notes' => "- Patch sécurité authentification OCPP\n- Correction affichage kWh sur écran",
            'file_path'     => '/firmware/ev-fw-5.5.1-tn.bin',
            'file_size'     => 8190000,
            'status'        => 'Deprecated',
            'released_at'   => now()->subMonths(8),
        ]);

        $fw3 = FirmwareUpdate::updateOrCreate(['version' => '6.0.0-beta'], [
            'description'   => 'Version bêta — support OCPP 2.0.1 et paiement CB intégré',
            'release_notes' => "- Support OCPP 2.0.1 complet\n- Module paiement TPE intégré (Monétique Tunisie)\n- Interface arabe/français\n- Rapport consommation mensuel automatique",
            'file_path'     => '/firmware/ev-fw-6.0.0-beta-tn.bin',
            'file_size'     => 9800000,
            'status'        => 'Draft',
            'released_at'   => null,
        ]);

        $deployData = [
            ['ref' => 'TN-LAC-001',    'fw' => $fw1, 'status' => 'Completed', 'daysAgo' => 45],
            ['ref' => 'TN-LAC-002',    'fw' => $fw1, 'status' => 'Completed', 'daysAgo' => 44],
            ['ref' => 'TN-A1-GRB-001', 'fw' => $fw1, 'status' => 'Completed', 'daysAgo' => 30],
            ['ref' => 'TN-AITC-P1',    'fw' => $fw1, 'status' => 'Completed', 'daysAgo' => 20],
            ['ref' => 'TN-AVB-001',    'fw' => $fw1, 'status' => 'Failed',    'daysAgo' => 10,
             'error' => 'Timeout lors du téléchargement. Connexion réseau instable sur site.'],
            ['ref' => 'TN-MARS-PLM-001','fw' => $fw1, 'status' => 'Pending',  'daysAgo' => 1],
        ];

        foreach ($deployData as $dd) {
            $cp = $chargePoints[$dd['ref']] ?? null;
            if (!$cp) continue;
            if (FirmwareDeployment::where('charge_point_id', $cp->id)->where('firmware_update_id', $dd['fw']->id)->exists()) continue;

            FirmwareDeployment::create([
                'charge_point_id'    => $cp->id,
                'firmware_update_id' => $dd['fw']->id,
                'status'             => $dd['status'],
                'started_at'         => now()->subDays($dd['daysAgo']),
                'completed_at'       => in_array($dd['status'], ['Completed', 'Failed'])
                    ? now()->subDays($dd['daysAgo'])->addMinutes(rand(20, 50))
                    : null,
                'error_message'      => $dd['error'] ?? null,
            ]);
        }

        // ── Vehicles ──────────────────────────────────────────────────────
        $vehicleData = [
            ['user' => 'client1@evcharge.tn',      'marque' => 'Renault',    'modele' => 'Zoe E-Tech 52kWh',  'immat' => '100TU1234', 'conn' => 'Type2', 'bat' => 52,  'couleur' => 'Blanc',   'annee' => '2023'],
            ['user' => 'client2@evcharge.tn',      'marque' => 'Peugeot',    'modele' => 'e-208',             'immat' => '200TU5678', 'conn' => 'CCS',   'bat' => 50,  'couleur' => 'Gris',    'annee' => '2024'],
            ['user' => 'exploitant@evcharge.tn',   'marque' => 'Volkswagen', 'modele' => 'ID.4 Pro',          'immat' => '300TU9012', 'conn' => 'CCS',   'bat' => 77,  'couleur' => 'Bleu',    'annee' => '2023'],
            ['user' => 'technicien@evcharge.tn',   'marque' => 'Tesla',      'modele' => 'Model 3 RWD',       'immat' => '400TU3456', 'conn' => 'CCS',   'bat' => 60,  'couleur' => 'Noir',    'annee' => '2022'],
            ['user' => 'client1@evcharge.tn',      'marque' => 'Hyundai',    'modele' => 'IONIQ 5',           'immat' => '500TU7890', 'conn' => 'CCS',   'bat' => 72,  'couleur' => 'Vert',    'annee' => '2024'],
        ];

        foreach ($vehicleData as $vd) {
            $user = $createdUsers[$vd['user']] ?? null;
            if (!$user) continue;
            if (Vehicle::where('immatriculation', $vd['immat'])->exists()) continue;

            Vehicle::create([
                'user_id'           => $user->id,
                'marque'            => $vd['marque'],
                'modele'            => $vd['modele'],
                'immatriculation'   => $vd['immat'],
                'type_connecteur'   => $vd['conn'],
                'capacite_batterie' => $vd['bat'],
                'couleur'           => $vd['couleur'],
                'annee'             => $vd['annee'],
                'statut'            => 'Actif',
            ]);
        }

        $this->command->info('');
        $this->command->info('✅  Données Tunisie seedées avec succès !');
        $this->command->info('   10 bornes (Tunis, Sfax, Sousse, La Marsa, autoroutes)');
        $this->command->info('   3 tarifs en TND | 9 badges RFID | 10 sessions | 10 paiements');
        $this->command->info('   4 alertes | 6 tâches maintenance | 3 versions firmware | 5 véhicules');
        $this->command->info('');
        $this->command->info('Comptes :');
        $this->command->info('   adem@test.com              / password123  (Admin)');
        $this->command->info('   exploitant@evcharge.tn     / password123  (Exploitant)');
        $this->command->info('   technicien@evcharge.tn     / password123  (Technicien)');
        $this->command->info('   serviceclient@evcharge.tn  / password123  (ServiceClient)');
        $this->command->info('   client1@evcharge.tn        / password123  (Client)');
        $this->command->info('   client2@evcharge.tn        / password123  (Client)');
    }
}
