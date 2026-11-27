<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RfidBadge extends Model
{
    protected $fillable = [
        'code',
        'libelle',
        'user_id',
        'actif',
        'expire_le',
    ];

    protected $casts = [
        'actif'     => 'boolean',
        'expire_le' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * A badge is valid if it is active and not expired.
     */
    public function isValid(): bool
    {
        if (!$this->actif) return false;
        if ($this->expire_le && $this->expire_le->isPast()) return false;
        return true;
    }
}
