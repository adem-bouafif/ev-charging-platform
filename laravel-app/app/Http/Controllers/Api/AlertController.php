<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Models\ChargePoint;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    /** List alerts — unread first, then by date desc */
    public function index(Request $request)
    {
        $query = Alert::with('chargePoint:id,nom,reference,adresse')
            ->orderBy('lue')
            ->orderBy('created_at', 'desc');

        if ($request->has('lue')) {
            $query->where('lue', (bool) $request->lue);
        }

        if ($request->has('resolue')) {
            $request->resolue === 'true'
                ? $query->whereNotNull('resolue_le')
                : $query->whereNull('resolue_le');
        }

        return $query->paginate(30);
    }

    /** Count of unread alerts — used for the sidebar badge */
    public function unreadCount()
    {
        $count = Alert::where('lue', false)->whereNull('resolue_le')->count();
        return response()->json(['count' => $count]);
    }

    /** Mark one alert as read */
    public function markRead(string $id)
    {
        Alert::findOrFail($id)->update(['lue' => true]);
        return response()->json(['message' => 'Alerte marquée comme lue']);
    }

    /** Mark ALL unread alerts as read */
    public function markAllRead()
    {
        Alert::where('lue', false)->update(['lue' => true]);
        return response()->json(['message' => 'Toutes les alertes marquées comme lues']);
    }

    /** Summary stats */
    public function stats()
    {
        return response()->json([
            'total'        => Alert::count(),
            'non_lues'     => Alert::where('lue', false)->whereNull('resolue_le')->count(),
            'actives'      => Alert::whereNull('resolue_le')->count(),
            'resolues'     => Alert::whereNotNull('resolue_le')->count(),
        ]);
    }
}
