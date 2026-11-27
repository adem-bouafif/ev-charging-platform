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
        'dernier_heartbeat', 'tariff_id',
    ];

    protected $casts = [
        'dernier_heartbeat' => 'datetime',
        'latitude'  => 'decimal:7',
        'longitude' => 'decimal:7',
    ];

    public function tariff(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(\App\Models\Tariff::class);
    }

    public function connectors(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(\App\Models\ChargePointConnector::class);
    }

    public function syncConnectorCount(): void
    {
        $this->update([
            'nombre_connecteurs' => $this->connectors()->count(),
        ]);
    }
}
