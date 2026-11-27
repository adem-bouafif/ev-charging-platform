<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChargePointConnector extends Model
{
    use HasUuids;

    protected $table = 'charge_point_connectors';

    protected $fillable = [
        'charge_point_id',
        'numero',
        'type',
        'puissance_nominale_kw',
        'etat',
    ];

    protected $casts = [
        'puissance_nominale_kw' => 'decimal:2',
    ];

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }
}
