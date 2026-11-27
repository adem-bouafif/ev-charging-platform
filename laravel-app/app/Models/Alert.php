<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alert extends Model
{
    protected $fillable = [
        'charge_point_id',
        'type',
        'message',
        'etat_precedent',
        'etat_nouveau',
        'lue',
        'resolue_le',
    ];

    protected $casts = [
        'lue'        => 'boolean',
        'resolue_le' => 'datetime',
    ];

    public function chargePoint(): BelongsTo
    {
        return $this->belongsTo(ChargePoint::class);
    }

    /** États qui déclenchent une alerte */
    public static function isCritical(string $etat): bool
    {
        return in_array($etat, ['Defaut', 'HorsService', 'Deconnectee']);
    }

    public static function typeFromEtat(string $etat): string
    {
        return match ($etat) {
            'Defaut'      => 'etat_defaut',
            'HorsService' => 'etat_hors_service',
            'Deconnectee' => 'deconnexion',
            default       => 'etat_inconnu',
        };
    }

    public static function messageFromEtat(string $nom, string $etat): string
    {
        return match ($etat) {
            'Defaut'      => "La borne \"{$nom}\" est en defaut.",
            'HorsService' => "La borne \"{$nom}\" est hors service.",
            'Deconnectee' => "La borne \"{$nom}\" s'est deconnectee.",
            default       => "La borne \"{$nom}\" a change d'etat : {$etat}.",
        };
    }
}
