<?php

namespace App\Http\Controllers\Api;

use App\Models\FirmwareDeployment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FirmwareDeploymentController extends \App\Http\Controllers\Controller
{
    public function index(): JsonResponse
    {
        $deployments = FirmwareDeployment::with('chargePoint', 'firmwareUpdate')
            ->orderByDesc('created_at')
            ->get();
        return response()->json($deployments);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'charge_point_id' => 'required|uuid|exists:charge_points,id',
            'firmware_update_id' => 'required|uuid|exists:firmware_updates,id',
        ]);

        $deployment = FirmwareDeployment::create([
            ...$validated,
            'status' => 'Pending',
        ]);

        return response()->json($deployment, 201);
    }

    public function show(string $id): JsonResponse
    {
        $deployment = FirmwareDeployment::with('chargePoint', 'firmwareUpdate')
            ->findOrFail($id);
        return response()->json($deployment);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $deployment = FirmwareDeployment::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:Pending,In Progress,Completed,Failed,Rolled Back',
            'error_message' => 'nullable|string',
        ]);

        if ($validated['status'] === 'In Progress' && !$deployment->started_at) {
            $deployment->started_at = now();
        }

        if (in_array($validated['status'], ['Completed', 'Rolled Back', 'Failed']) && !$deployment->completed_at) {
            $deployment->completed_at = now();
        }

        $deployment->update($validated);

        return response()->json($deployment);
    }

    public function cancel(string $id): JsonResponse
    {
        $deployment = FirmwareDeployment::findOrFail($id);

        if (!in_array($deployment->status, ['Pending', 'In Progress'])) {
            return response()->json(['error' => 'Cannot cancel this deployment'], 400);
        }

        $deployment->update(['status' => 'Failed', 'completed_at' => now()]);

        return response()->json($deployment);
    }

    public function rollback(string $id): JsonResponse
    {
        $deployment = FirmwareDeployment::findOrFail($id);

        if ($deployment->status !== 'Completed') {
            return response()->json(['error' => 'Can only rollback completed deployments'], 400);
        }

        $deployment->update([
            'status' => 'Rolled Back',
            'completed_at' => now(),
        ]);

        return response()->json($deployment);
    }

    public function stats(): JsonResponse
    {
        $total = FirmwareDeployment::count();
        $pending = FirmwareDeployment::where('status', 'Pending')->count();
        $inProgress = FirmwareDeployment::where('status', 'In Progress')->count();
        $completed = FirmwareDeployment::where('status', 'Completed')->count();
        $failed = FirmwareDeployment::where('status', 'Failed')->count();

        return response()->json(compact('total', 'pending', 'inProgress', 'completed', 'failed'));
    }
}
