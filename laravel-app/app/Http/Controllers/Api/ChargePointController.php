<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChargePoint;
use Illuminate\Http\Request;

class ChargePointController extends Controller
{
    public function index()
    {
        return ChargePoint::orderBy('nom')->get();
    }

    public function show(string $id)
    {
        return ChargePoint::findOrFail($id);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'reference' => 'required|string|unique:charge_points,reference',
            'numero_serie' => 'required|string|unique:charge_points,numero_serie',
            'modele' => 'required|string',
            'fabricant' => 'required|string',
            'adresse' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'version_ocpp' => 'required|in:1.6,2.0.1',
            'nombre_connecteurs' => 'required|integer|min:1',
            'puissance' => 'nullable|numeric',
        ]);

        return ChargePoint::create($data);
    }

    public function update(Request $request, string $id)
    {
        $chargePoint = ChargePoint::findOrFail($id);

        $data = $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'reference' => 'sometimes|required|string|unique:charge_points,reference,' . $id,
            'numero_serie' => 'sometimes|required|string|unique:charge_points,numero_serie,' . $id,
            'modele' => 'sometimes|required|string',
            'fabricant' => 'sometimes|required|string',
            'adresse' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'version_ocpp' => 'sometimes|required|in:1.6,2.0.1',
            'nombre_connecteurs' => 'sometimes|required|integer|min:1',
            'puissance' => 'nullable|numeric',
            'etat' => 'sometimes|required|in:Disponible,Occupee,HorsService,Maintenance,Deconnectee,Defaut',
        ]);

        $chargePoint->update($data);

        return $chargePoint;
    }

    public function destroy(string $id)
    {
        ChargePoint::findOrFail($id)->delete();
        return response()->json(['message' => 'Borne supprimée'], 200);
    }
}