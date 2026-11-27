<?php

namespace Database\Seeders;

use App\Models\RfidBadge;
use App\Models\User;
use Illuminate\Database\Seeder;

class RfidBadgeSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::whereHas('role', fn($q) => $q->where('nom', 'Admin'))->first();

        $badges = [
            [
                'code'    => 'BADGE-ADMIN-001',
                'libelle' => 'Badge Admin principal',
                'user_id' => $admin?->id,
                'actif'   => true,
            ],
            [
                'code'    => 'BADGE-TEST-002',
                'libelle' => 'Badge de test actif',
                'user_id' => null,
                'actif'   => true,
            ],
            [
                'code'    => 'BADGE-EXPIRE-003',
                'libelle' => 'Badge expiré (test)',
                'user_id' => null,
                'actif'   => true,
                'expire_le' => now()->subDay(),
            ],
            [
                'code'    => 'BADGE-DESACTIVE-004',
                'libelle' => 'Badge désactivé (test)',
                'user_id' => null,
                'actif'   => false,
            ],
        ];

        foreach ($badges as $badge) {
            RfidBadge::updateOrCreate(['code' => $badge['code']], $badge);
        }
    }
}
