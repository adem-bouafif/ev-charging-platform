<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FirmwareDeployment extends Model
{
    use HasUuids;

    protected $fillable = [
        'charge_point_id', 'firmware_update_id', 'status',
        'error_message', 'started_at', 'completed_at',
    ];

    protected $casts = [
        'started_at'   => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }

    public function firmwareUpdate(): BelongsTo
    {
        return $this->belongsTo(FirmwareUpdate::class);
    }
}
