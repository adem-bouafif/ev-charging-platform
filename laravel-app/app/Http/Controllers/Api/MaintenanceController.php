<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaintenanceTask;
use Illuminate\Http\Request;

class MaintenanceController extends Controller
{
    public function index(Request $request)
    {
        $query = MaintenanceTask::with('chargePoint:id,nom,reference')
            ->orderByRaw("CASE statut WHEN 'Ouverte' THEN 0 WHEN 'EnCours' THEN 1 ELSE 2 END")
            ->orderBy('created_at', 'desc');

        if ($request->has('statut')) {
            $query->where('statut', $request->statut);
        }

        return $query->paginate(30);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'charge_point_id' => 'required|exists:charge_points,id',
            'titre'           => 'required|string|max:255',
            'description'     => 'nullable|string',
            'priorite'        => 'in:Faible,Moyenne,Haute,Urgente',
            'statut'          => 'in:Ouverte,EnCours',
            'date_echeance'   => 'nullable|date',
            'assigned_to'     => 'nullable|string',
        ]);

        $task = MaintenanceTask::create($data);
        return $task->load('chargePoint:id,nom,reference');
    }

    public function resolve(Request $request, string $id)
    {
        $task = MaintenanceTask::findOrFail($id);
        $task->update(['statut' => 'Resolu']);
        return $task->load('chargePoint:id,nom,reference');
    }

    public function destroy(string $id)
    {
        MaintenanceTask::findOrFail($id)->delete();
        return response()->json(['message' => 'Tâche supprimée']);
    }
}
