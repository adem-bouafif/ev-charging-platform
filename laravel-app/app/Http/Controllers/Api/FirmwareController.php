<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FirmwareDeployment;
use App\Models\FirmwareUpdate;
use Illuminate\Http\Request;

class FirmwareController extends Controller
{
    public function indexUpdates()
    {
        return FirmwareUpdate::withCount('deployments')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function storeUpdate(Request $request)
    {
        $data = $request->validate([
            'version'       => 'required|string|unique:firmware_updates,version',
            'description'   => 'nullable|string',
            'release_notes' => 'nullable|string',
            'file_path'     => 'required|string',
            'file_hash'     => 'nullable|string',
            'status'        => 'in:Draft,Available,Deprecated,Archived',
            'released_at'   => 'nullable|date',
        ]);

        return FirmwareUpdate::create($data);
    }

    public function indexDeployments()
    {
        return FirmwareDeployment::with([
            'chargePoint:id,nom,reference',
            'firmwareUpdate:id,version,status',
        ])->orderBy('created_at', 'desc')->get();
    }

    public function storeDeployment(Request $request)
    {
        $data = $request->validate([
            'charge_point_id'    => 'required|exists:charge_points,id',
            'firmware_update_id' => 'required|exists:firmware_updates,id',
        ]);

        $deployment = FirmwareDeployment::create([
            ...$data,
            'status'     => 'Pending',
            'started_at' => now(),
        ]);

        return $deployment->load(['chargePoint:id,nom,reference', 'firmwareUpdate:id,version']);
    }
}
