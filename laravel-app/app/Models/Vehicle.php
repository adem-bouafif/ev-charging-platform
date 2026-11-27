<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vehicle extends Model
{
    use HasUuids;

    protected $fillable = [
        'user_id', 'marque', 'modele', 'immatriculation',
        'type_connecteur', 'capacite_batterie', 'couleur',
        'annee', 'notes', 'statut',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
