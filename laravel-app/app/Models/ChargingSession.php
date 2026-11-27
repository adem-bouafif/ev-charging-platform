<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChargingSession extends Model
{
    protected $fillable = [
        'charge_point_id',
        'transaction_id',
        'connector_id',
        'id_tag',
        'meter_start',
        'meter_stop',
        'last_meter_value',
        'statut',
        'debut_charge',
        'fin_charge',
    ];

    protected $casts = [
        'debut_charge' => 'datetime',
        'fin_charge'   => 'datetime',
        'last_meter_value' => 'integer',
    ];

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }

    /**
     * Énergie consommée en kWh (null si session en cours)
     */
    public function getEnergieKwhAttribute(): ?float
    {
        if ($this->meter_stop === null) return null;
        return round(($this->meter_stop - $this->meter_start) / 1000, 2);
    }

    /**
     * Durée en minutes (null si session en cours)
     */
    public function getDureeMinutesAttribute(): ?int
    {
        if (!$this->fin_charge) return null;
        return (int) $this->debut_charge->diffInMinutes($this->fin_charge);
    }
}
