<?php

namespace App\Http\Controllers\Api;

use App\Models\FirmwareUpdate;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class FirmwareUpdateController extends \App\Http\Controllers\Controller
{
    public function index(): JsonResponse
    {
        $updates = FirmwareUpdate::with('deployments')
            ->orderByDesc('released_at')
            ->get();
        return response()->json($updates);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'version' => 'required|string|unique:firmware_updates',
            'description' => 'nullable|string',
            'release_notes' => 'nullable|string',
            'file_path' => 'required|string',
            'file_hash' => 'nullable|string',
            'file_size' => 'nullable|integer|min:1',
        ]);

        $update = FirmwareUpdate::create($validated);

        return response()->json($update, 201);
    }

    public function show(string $id): JsonResponse
    {
        $update = FirmwareUpdate::with('deployments.chargePoint')
            ->findOrFail($id);
        return response()->json($update);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $update = FirmwareUpdate::findOrFail($id);

        $validated = $request->validate([
            'description' => 'sometimes|string',
            'release_notes' => 'sometimes|string',
            'status' => 'sometimes|in:Draft,Available,Deprecated,Archived',
            'released_at' => 'sometimes|date',
        ]);

        $update->update($validated);

        return response()->json($update);
    }

    public function destroy(string $id): JsonResponse
    {
        $update = FirmwareUpdate::findOrFail($id);
        $update->delete();
        return response()->json(null, 204);
    }

    public function publish(string $id): JsonResponse
    {
        $update = FirmwareUpdate::findOrFail($id);
        $update->update([
            'status' => 'Available',
            'released_at' => now(),
        ]);
        return response()->json($update);
    }
}
