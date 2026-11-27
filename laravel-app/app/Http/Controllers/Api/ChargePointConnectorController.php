<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChargePoint;
use App\Models\ChargePointConnector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChargePointConnectorController extends Controller
{
    public function index(string $chargePointId): JsonResponse
    {
        $chargePoint = ChargePoint::findOrFail($chargePointId);

        return response()->json(
            $chargePoint->connectors()->orderBy('numero')->get()
        );
    }

    public function store(Request $request, string $chargePointId): JsonResponse
    {
        $chargePoint = ChargePoint::findOrFail($chargePointId);

        $data = $request->validate([
            'numero' => ['required', 'integer', 'min:1'],
            'type' => ['required', 'string', 'max:50'],
            'puissance_nominale_kw' => ['nullable', 'numeric', 'min:0'],
            'etat' => ['nullable', 'in:Disponible,Occupee,HorsService,Maintenance,Deconnectee,Defaut'],
        ]);

        $data['charge_point_id'] = $chargePoint->id;
        $data['etat'] = $data['etat'] ?? 'Disponible';

        $connector = $chargePoint->connectors()->create($data);
        $chargePoint->syncConnectorCount();

        return response()->json($connector, 201);
    }

    public function update(Request $request, string $chargePointId, string $connectorId): JsonResponse
    {
        $chargePoint = ChargePoint::findOrFail($chargePointId);
        $connector = $chargePoint->connectors()->whereKey($connectorId)->firstOrFail();

        $data = $request->validate([
            'numero' => ['sometimes', 'required', 'integer', 'min:1'],
            'type' => ['sometimes', 'required', 'string', 'max:50'],
            'puissance_nominale_kw' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'etat' => ['sometimes', 'required', 'in:Disponible,Occupee,HorsService,Maintenance,Deconnectee,Defaut'],
        ]);

        $connector->update($data);

        return response()->json($connector);
    }

    public function destroy(string $chargePointId, string $connectorId): JsonResponse
    {
        $chargePoint = ChargePoint::findOrFail($chargePointId);
        $connector = $chargePoint->connectors()->whereKey($connectorId)->firstOrFail();
        $connector->delete();
        $chargePoint->syncConnectorCount();

        return response()->json(['message' => 'Connecteur supprimé']);
    }
}
