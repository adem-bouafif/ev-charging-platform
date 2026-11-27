<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceTask extends Model
{
    protected $fillable = [
        'charge_point_id', 'titre', 'description',
        'priorite', 'statut', 'date_echeance', 'assigned_to',
    ];

    protected $casts = ['date_echeance' => 'datetime'];

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }
}
