<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class VehicleController extends Controller
{
    public function index()
    {
        return Vehicle::where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'marque'           => 'required|string|max:100',
            'modele'           => 'required|string|max:100',
            'immatriculation'  => 'required|string|max:20|unique:vehicles,immatriculation',
            'type_connecteur'  => 'nullable|in:CCS,Type2,CHAdeMO,AC,DC',
            'capacite_batterie'=> 'nullable|numeric|min:0',
            'couleur'          => 'nullable|string|max:50',
            'annee'            => 'nullable|string|size:4',
            'notes'            => 'nullable|string',
        ]);

        $data['user_id'] = Auth::id();
        return Vehicle::create($data);
    }

    public function update(Request $request, string $id)
    {
        $vehicle = Vehicle::where('id', $id)->where('user_id', Auth::id())->firstOrFail();

        $data = $request->validate([
            'marque'           => 'sometimes|string|max:100',
            'modele'           => 'sometimes|string|max:100',
            'immatriculation'  => 'sometimes|string|max:20|unique:vehicles,immatriculation,'.$id,
            'type_connecteur'  => 'nullable|in:CCS,Type2,CHAdeMO,AC,DC',
            'capacite_batterie'=> 'nullable|numeric|min:0',
            'couleur'          => 'nullable|string|max:50',
            'annee'            => 'nullable|string|size:4',
            'notes'            => 'nullable|string',
            'statut'           => 'sometimes|in:Actif,Inactif,Archived',
        ]);

        $vehicle->update($data);
        return $vehicle;
    }

    public function destroy(string $id)
    {
        Vehicle::where('id', $id)->where('user_id', Auth::id())->firstOrFail()->delete();
        return response()->json(['message' => 'Véhicule supprimé']);
    }
}
