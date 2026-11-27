<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RfidBadge;
use Illuminate\Http\Request;

class RfidBadgeController extends Controller
{
    public function index()
    {
        return RfidBadge::with('user:id,name,email')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code'      => 'required|string|max:64|unique:rfid_badges,code',
            'libelle'   => 'nullable|string|max:255',
            'user_id'   => 'nullable|exists:users,id',
            'actif'     => 'boolean',
            'expire_le' => 'nullable|date|after:today',
        ]);

        $badge = RfidBadge::create($data);
        return $badge->load('user:id,name,email');
    }

    public function update(Request $request, string $id)
    {
        $badge = RfidBadge::findOrFail($id);

        $data = $request->validate([
            'code'      => 'sometimes|required|string|max:64|unique:rfid_badges,code,' . $id,
            'libelle'   => 'nullable|string|max:255',
            'user_id'   => 'nullable|exists:users,id',
            'actif'     => 'boolean',
            'expire_le' => 'nullable|date',
        ]);

        $badge->update($data);
        return $badge->load('user:id,name,email');
    }

    public function destroy(string $id)
    {
        RfidBadge::findOrFail($id)->delete();
        return response()->json(['message' => 'Badge supprimé']);
    }

    /** Quick toggle active/inactive without a full PUT */
    public function toggle(string $id)
    {
        $badge = RfidBadge::findOrFail($id);
        $badge->update(['actif' => !$badge->actif]);
        return $badge->load('user:id,name,email');
    }
}
