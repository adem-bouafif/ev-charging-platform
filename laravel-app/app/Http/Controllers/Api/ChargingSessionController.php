<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChargingSession;
use Illuminate\Http\Request;

class ChargingSessionController extends Controller
{
    public function index(Request $request)
    {
        $query = ChargingSession::with('chargePoint')
            ->orderBy('debut_charge', 'desc');

        // Filtres optionnels
        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->has('charge_point_id')) {
            $query->where('charge_point_id', $request->charge_point_id);
        }

        $sessions = $query->paginate(20);

        // Ajouter les attributs calculés
        $sessions->getCollection()->transform(function ($session) {
            $session->append(['energie_kwh', 'duree_minutes']);
            return $session;
        });

        return $sessions;
    }

    public function show(string $id)
    {
        $session = ChargingSession::with('chargePoint')->findOrFail($id);
        $session->append(['energie_kwh', 'duree_minutes']);
        return $session;
    }

    public function stats()
    {
        $totalSessions   = ChargingSession::count();
        $enCours         = ChargingSession::where('statut', 'en_cours')->count();
        $terminees       = ChargingSession::where('statut', 'terminee')->count();
        $energieTotale   = ChargingSession::whereNotNull('meter_stop')
            ->selectRaw('ROUND(SUM(meter_stop - meter_start) / 1000.0, 2) as total')
            ->value('total') ?? 0;

        return response()->json([
            'total_sessions'   => $totalSessions,
            'en_cours'         => $enCours,
            'terminees'        => $terminees,
            'energie_totale_kwh' => (float) $energieTotale,
        ]);
    }
}
