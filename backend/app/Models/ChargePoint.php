<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ChargePoint extends Model
{
    use HasUuids;

    protected $fillable = [
        'nom', 'reference', 'numero_serie', 'modele', 'fabricant',
        'adresse', 'latitude', 'longitude', 'version_firmware',
        'version_ocpp', 'nombre_connecteurs', 'puissance', 'etat',
        'dernier_heartbeat',
    ];

    protected $casts = [
        'dernier_heartbeat' => 'datetime',
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
    ];
}
