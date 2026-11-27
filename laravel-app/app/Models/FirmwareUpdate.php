<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FirmwareUpdate extends Model
{
    use HasUuids;

    protected $fillable = [
        'version', 'description', 'release_notes',
        'file_path', 'file_hash', 'file_size', 'status', 'released_at',
    ];

    protected $casts = ['released_at' => 'datetime'];

    public function deployments(): HasMany
    {
        return $this->hasMany(FirmwareDeployment::class);
    }
}
