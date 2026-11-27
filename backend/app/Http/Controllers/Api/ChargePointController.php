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
}
