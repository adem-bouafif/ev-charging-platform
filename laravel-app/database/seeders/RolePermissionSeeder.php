<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Permissions regroupées par module (extensible au fur et à mesure des modules)
        $permissions = [
            // Bornes
            ['slug' => 'charge_points.view', 'module' => 'Bornes', 'description' => 'Voir les bornes'],
            ['slug' => 'charge_points.create', 'module' => 'Bornes', 'description' => 'Créer une borne'],
            ['slug' => 'charge_points.update', 'module' => 'Bornes', 'description' => 'Modifier une borne'],
            ['slug' => 'charge_points.delete', 'module' => 'Bornes', 'description' => 'Supprimer une borne'],

            // Utilisateurs (gestion des comptes, réservée à l'admin)
            ['slug' => 'users.view', 'module' => 'Utilisateurs', 'description' => 'Voir les utilisateurs'],
            ['slug' => 'users.create', 'module' => 'Utilisateurs', 'description' => 'Créer un utilisateur'],
            ['slug' => 'users.update', 'module' => 'Utilisateurs', 'description' => 'Modifier un utilisateur'],
            ['slug' => 'users.delete', 'module' => 'Utilisateurs', 'description' => 'Supprimer un utilisateur'],

            // Alertes
            ['slug' => 'alerts.view', 'module' => 'Alertes', 'description' => 'Voir les alertes'],

            // Sessions de recharge
            ['slug' => 'sessions.view', 'module' => 'Sessions', 'description' => 'Voir les sessions de recharge'],

            // Badges RFID
            ['slug' => 'rfid.view',   'module' => 'RFID', 'description' => 'Voir les badges RFID'],
            ['slug' => 'rfid.create', 'module' => 'RFID', 'description' => 'Créer un badge RFID'],
            ['slug' => 'rfid.update', 'module' => 'RFID', 'description' => 'Modifier un badge RFID'],
            ['slug' => 'rfid.delete', 'module' => 'RFID', 'description' => 'Supprimer un badge RFID'],

            // Maintenance
            ['slug' => 'maintenance.view', 'module' => 'Maintenance', 'description' => 'Voir la maintenance'],
            ['slug' => 'maintenance.manage', 'module' => 'Maintenance', 'description' => 'Gérer la maintenance'],

            // Paiement
            ['slug' => 'payments.view',   'module' => 'Paiement', 'description' => 'Voir les paiements'],
            ['slug' => 'payments.manage', 'module' => 'Paiement', 'description' => 'Gérer les paiements'],

            // Tarification
            ['slug' => 'tariffs.view',   'module' => 'Tarification', 'description' => 'Voir les tarifs'],
            ['slug' => 'tariffs.manage', 'module' => 'Tarification', 'description' => 'Gérer les tarifs'],

            // Journal d'audit
            ['slug' => 'audit.view',   'module' => 'Audit', 'description' => 'Voir les journaux d\'audit'],
            ['slug' => 'audit.export', 'module' => 'Audit', 'description' => 'Exporter les journaux d\'audit'],

            // Gestion Firmware
            ['slug' => 'firmware.view',   'module' => 'Firmware', 'description' => 'Voir les mises à jour firmware'],
            ['slug' => 'firmware.manage', 'module' => 'Firmware', 'description' => 'Gérer les mises à jour firmware'],
        ];

        foreach ($permissions as $perm) {
            Permission::updateOrCreate(['slug' => $perm['slug']], $perm);
        }

        // Rôles avec leurs permissions associées
        $roleDefinitions = [
            'Admin' => Permission::pluck('slug')->toArray(), // toutes les permissions
            'Exploitant' => [
                'charge_points.view', 'charge_points.create', 'charge_points.update', 'charge_points.delete',
                'alerts.view',
                'sessions.view',
                'rfid.view', 'rfid.create', 'rfid.update', 'rfid.delete',
                'tariffs.view', 'tariffs.manage',
                'maintenance.view', 'maintenance.manage',
                'payments.view', 'payments.manage',
                'audit.view', 'audit.export',
                'firmware.view', 'firmware.manage',
            ],
            'Technicien' => [
                'charge_points.view', 'charge_points.update',
                'alerts.view',
                'sessions.view',
                'rfid.view',
                'tariffs.view',
                'maintenance.view', 'maintenance.manage',
                'audit.view',
                'firmware.view', 'firmware.manage',
            ],
            'ServiceClient' => [
                'charge_points.view',
                'alerts.view',
                'sessions.view',
                'rfid.view',
                'tariffs.view',
                'payments.view',
                'audit.view',
            ],
            'Client' => [
                'charge_points.view',
                'sessions.view',
            ],
        ];

        foreach ($roleDefinitions as $roleName => $slugs) {
            $role = Role::updateOrCreate(['nom' => $roleName]);
            $permissionIds = Permission::whereIn('slug', $slugs)->pluck('id');
            $role->permissions()->sync($permissionIds);
        }
    }
}