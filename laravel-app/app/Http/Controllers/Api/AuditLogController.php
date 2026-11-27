<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request)
    {
        $query = AuditLog::with('user:id,name,email')
            ->orderBy('created_at', 'desc');

        if ($request->has('action')) {
            $query->where('action', $request->action);
        }
        if ($request->has('model_type')) {
            $query->where('model_type', $request->model_type);
        }

        return $query->limit(500)->get();
    }

    public function export(Request $request)
    {
        $logs = AuditLog::with('user:id,name,email')
            ->orderBy('created_at', 'desc')
            ->when($request->action, fn($q) => $q->where('action', $request->action))
            ->when($request->model_type, fn($q) => $q->where('model_type', $request->model_type))
            ->get();

        return response()->json($logs)
            ->header('Content-Disposition', 'attachment; filename="audit-logs.json"');
    }
}
