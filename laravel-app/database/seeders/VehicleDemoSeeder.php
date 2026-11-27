<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class VehicleDemoSeeder extends Seeder
{
    public function run(): void
    {
        $clientRole = Role::where('nom', 'Client')->first();

        $users = User::query()->when($clientRole, function ($query) use ($clientRole) {
            $query->where('role_id', $clientRole->id);
        })->get();

        if ($users->isEmpty()) {
            $users = collect([
                User::firstOrCreate(
                    ['email' => 'client.1@example.com'],
                    ['name' => 'Sonia Ben Ali', 'password' => bcrypt('password'), 'role_id' => $clientRole?->id]
                ),
                User::firstOrCreate(
                    ['email' => 'client.2@example.com'],
                    ['name' => 'Youssef Trabelsi', 'password' => bcrypt('password'), 'role_id' => $clientRole?->id]
                ),
                User::firstOrCreate(
                    ['email' => 'client.3@example.com'],
                    ['name' => 'Nadia Khelifi', 'password' => bcrypt('password'), 'role_id' => $clientRole?->id]
                ),
            ]);
        }

        $vehicles = [
            ['user' => $users[0]->email ?? 'client.1@example.com', 'marque' => 'Tesla', 'modele' => 'Model 3', 'immatriculation' => 'TN-123-456', 'type_connecteur' => 'CCS', 'capacite_batterie' => 58.0, 'couleur' => 'Blanc', 'annee' => '2024', 'statut' => 'Actif'],
            ['user' => $users[1]->email ?? 'client.2@example.com', 'marque' => 'BMW', 'modele' => 'i4', 'immatriculation' => 'TN-456-789', 'type_connecteur' => 'Type2', 'capacite_batterie' => 80.0, 'couleur' => 'Noir', 'annee' => '2023', 'statut' => 'Actif'],
            ['user' => $users[2]->email ?? 'client.3@example.com', 'marque' => 'Renault', 'modele' => 'Megane E-Tech', 'immatriculation' => 'TN-789-123', 'type_connecteur' => 'CCS', 'capacite_batterie' => 60.0, 'couleur' => 'Gris', 'annee' => '2024', 'statut' => 'Actif'],
            ['user' => $users[0]->email ?? 'client.1@example.com', 'marque' => 'Mercedes', 'modele' => 'EQE', 'immatriculation' => 'TN-321-654', 'type_connecteur' => 'Type2', 'capacite_batterie' => 90.0, 'couleur' => 'Bleu', 'annee' => '2025', 'statut' => 'Actif'],
            ['user' => $users[1]->email ?? 'client.2@example.com', 'marque' => 'Peugeot', 'modele' => 'e-308', 'immatriculation' => 'TN-654-987', 'type_connecteur' => 'CCS', 'capacite_batterie' => 54.0, 'couleur' => 'Rouge', 'annee' => '2022', 'statut' => 'Inactif'],
            ['user' => $users[2]->email ?? 'client.3@example.com', 'marque' => 'Audi', 'modele' => 'Q4 e-tron', 'immatriculation' => 'TN-987-321', 'type_connecteur' => 'Type2', 'capacite_batterie' => 77.0, 'couleur' => 'Blanc', 'annee' => '2024', 'statut' => 'Actif'],
        ];

        foreach ($vehicles as $data) {
            $user = User::where('email', $data['user'])->first();
            if (!$user) {
                $user = $users->first();
            }

            Vehicle::updateOrCreate(
                ['immatriculation' => $data['immatriculation']],
                [
                    'user_id' => $user?->id,
                    'marque' => $data['marque'],
                    'modele' => $data['modele'],
                    'immatriculation' => $data['immatriculation'],
                    'type_connecteur' => $data['type_connecteur'],
                    'capacite_batterie' => $data['capacite_batterie'],
                    'couleur' => $data['couleur'],
                    'annee' => $data['annee'],
                    'notes' => 'Véhicule de démonstration généré automatiquement.',
                    'statut' => $data['statut'],
                ]
            );
        }
    }
}
