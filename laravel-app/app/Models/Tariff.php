<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tariff extends Model
{
    protected $fillable = [
        'nom',
        'description',
        'prix_kwh',
        'prix_minute',
        'frais_demarrage',
        'devise',
        'actif',
    ];

    protected $casts = [
        'actif'           => 'boolean',
        'prix_kwh'        => 'decimal:4',
        'prix_minute'     => 'decimal:4',
        'frais_demarrage' => 'decimal:4',
    ];

    public function chargePoints(): HasMany
    {
        return $this->hasMany(ChargePoint::class);
    }

    /**
     * Calculate the cost of a session given energy (kWh) and duration (minutes).
     */
    public function calculateCost(float $energyKwh, int $durationMinutes = 0): float
    {
        $cost = $this->frais_demarrage
            + ($energyKwh * $this->prix_kwh)
            + ($durationMinutes * $this->prix_minute);

        return round($cost, 2);
    }
}
