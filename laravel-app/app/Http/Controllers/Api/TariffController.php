<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChargePoint;
use App\Models\Tariff;
use Illuminate\Http\Request;

class TariffController extends Controller
{
    public function index()
    {
        return Tariff::withCount('chargePoints')
            ->orderBy('actif', 'desc')
            ->orderBy('nom')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom'             => 'required|string|max:255',
            'description'     => 'nullable|string',
            'prix_kwh'        => 'required|numeric|min:0',
            'prix_minute'     => 'nullable|numeric|min:0',
            'frais_demarrage' => 'nullable|numeric|min:0',
            'devise'          => 'nullable|string|size:3',
            'actif'           => 'boolean',
        ]);

        return Tariff::create($data);
    }

    public function update(Request $request, string $id)
    {
        $tariff = Tariff::findOrFail($id);

        $data = $request->validate([
            'nom'             => 'sometimes|required|string|max:255',
            'description'     => 'nullable|string',
            'prix_kwh'        => 'sometimes|required|numeric|min:0',
            'prix_minute'     => 'nullable|numeric|min:0',
            'frais_demarrage' => 'nullable|numeric|min:0',
            'devise'          => 'nullable|string|size:3',
            'actif'           => 'boolean',
        ]);

        $tariff->update($data);
        return $tariff->loadCount('chargePoints');
    }

    public function destroy(string $id)
    {
        $tariff = Tariff::findOrFail($id);
        // Unlink charge points before deleting
        ChargePoint::where('tariff_id', $id)->update(['tariff_id' => null]);
        $tariff->delete();
        return response()->json(['message' => 'Tarif supprimé']);
    }

    /** Assign a tariff to a charge point */
    public function assignToChargePoint(Request $request, string $chargePointId)
    {
        $data = $request->validate([
            'tariff_id' => 'nullable|exists:tariffs,id',
        ]);

        $cp = ChargePoint::findOrFail($chargePointId);
        $cp->update(['tariff_id' => $data['tariff_id']]);

        return $cp->load('tariff');
    }
}
