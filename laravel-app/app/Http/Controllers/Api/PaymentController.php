<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with([
            'chargePoint:id,nom,reference',
            'tariff:id,nom,prix_kwh',
        ])->orderBy('created_at', 'desc');

        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->has('charge_point_id')) {
            $query->where('charge_point_id', $request->charge_point_id);
        }

        return $query->paginate(20);
    }

    public function stats()
    {
        $total        = Payment::count();
        $enAttente    = Payment::where('statut', 'en_attente')->count();
        $payes        = Payment::where('statut', 'paye')->count();
        $revenuTotal  = Payment::where('statut', 'paye')
            ->sum('montant');
        $revenuAttente = Payment::where('statut', 'en_attente')
            ->sum('montant');
        $energieTotale = Payment::sum('energie_kwh');

        return response()->json([
            'total'            => $total,
            'en_attente'       => $enAttente,
            'payes'            => $payes,
            'revenu_total'     => round($revenuTotal, 2),
            'revenu_attente'   => round($revenuAttente, 2),
            'energie_totale_kwh' => round($energieTotale, 2),
        ]);
    }

    /** Mark a payment as paid */
    public function markPaid(string $id)
    {
        $payment = Payment::findOrFail($id);
        $payment->update([
            'statut'  => 'paye',
            'paye_le' => now(),
        ]);
        return $payment->load(['chargePoint:id,nom,reference', 'tariff:id,nom']);
    }

    /** Cancel a payment */
    public function cancel(string $id)
    {
        $payment = Payment::findOrFail($id);
        $payment->update(['statut' => 'annule']);
        return $payment;
    }
}
