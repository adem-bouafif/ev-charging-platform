<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'charging_session_id',
        'charge_point_id',
        'tariff_id',
        'id_tag',
        'energie_kwh',
        'duree_minutes',
        'montant',
        'devise',
        'statut',
        'paye_le',
    ];

    protected $casts = [
        'energie_kwh'   => 'decimal:3',
        'montant'       => 'decimal:2',
        'duree_minutes' => 'integer',
        'paye_le'       => 'datetime',
    ];

    public function session(): BelongsTo
    {
        return $this->belongsTo(ChargingSession::class, 'charging_session_id');
    }

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }

    public function tariff(): BelongsTo
    {
        return $this->belongsTo(Tariff::class);
    }

    /**
     * Calculate the payment amount from a session and its charge point's tariff.
     * Returns 0.00 if no tariff is assigned.
     */
    public static function calculateFromSession(ChargingSession $session): float
    {
        $chargePoint = $session->chargePoint()->with('tariff')->first();
        $tariff      = $chargePoint?->tariff;

        if (!$tariff) return 0.00;

        $energyKwh = ($session->meter_stop - $session->meter_start) / 1000;
        $duration  = $session->duree_minutes ?? 0;

        return $tariff->calculateCost($energyKwh, $duration);
    }
}
