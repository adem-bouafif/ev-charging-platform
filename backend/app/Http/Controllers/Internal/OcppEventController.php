<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Models\ChargePoint;
use Illuminate\Http\Request;

/**
 * Reçoit les événements transmis par le serveur OCPP (Node.js).
 * Ces routes sont protégées par un token partagé (voir routes/api.php),
 * PAS par l'auth JWT utilisateur classique — c'est une communication
 * service-à-service interne.
 */
class OcppEventController extends Controller
{
    public function bootNotification(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'chargePointVendor' => 'nullable|string',
            'chargePointModel' => 'nullable|string',
            'firmwareVersion' => 'nullable|string',
        ]);

        // On identifie la borne par sa référence (chargePointId envoyé en OCPP)
        $chargePoint = ChargePoint::firstOrCreate(
            ['reference' => $data['chargePointId']],
            [
                'nom' => $data['chargePointId'],
                'numero_serie' => $data['chargePointId'],
                'modele' => $data['chargePointModel'] ?? 'inconnu',
                'fabricant' => $data['chargePointVendor'] ?? 'inconnu',
                'version_ocpp' => '1.6',
                'nombre_connecteurs' => 1,
            ]
        );

        $chargePoint->update([
            'version_firmware' => $data['firmwareVersion'] ?? $chargePoint->version_firmware,
            'etat' => 'Disponible',
            'dernier_heartbeat' => now(),
        ]);

        return response()->json(['status' => 'ok']);
    }

    public function statusNotification(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'status' => 'required|string',
        ]);

        ChargePoint::where('reference', $data['chargePointId'])
            ->update(['etat' => $this->mapStatus($data['status'])]);

        // TODO: diffuser l'événement au frontend via Laravel Reverb/Pusher
        // event(new ChargePointStatusUpdated($data['chargePointId'], $data['status']));

        return response()->json(['status' => 'ok']);
    }

    public function authorize(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'idTag' => 'required|string',
        ]);

        // TODO: vérifier le badge RFID en base (table rfid_badges) + statut du compte client
        // $badge = RfidBadge::where('code', $data['idTag'])->first();
        // $status = $badge && $badge->isActive() ? 'Accepted' : 'Invalid';

        return response()->json(['status' => 'Invalid']); // placeholder prudent par défaut
    }

    public function startTransaction(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'connectorId' => 'required|integer',
            'idTag' => 'required|string',
            'meterStart' => 'required|integer',
        ]);

        // TODO: créer un enregistrement ChargingSession en base
        // $session = ChargingSession::create([...]);

        return response()->json(['transactionId' => rand(1000, 999999)]);
    }

    public function stopTransaction(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'transactionId' => 'required',
            'meterStop' => 'required|integer',
        ]);

        // TODO: clôturer la session, calculer énergie consommée et prix

        return response()->json(['status' => 'ok']);
    }

    public function meterValues(Request $request)
    {
        // TODO: stocker les relevés pour affichage temps réel de la progression de charge
        return response()->json(['status' => 'ok']);
    }

    private function mapStatus(string $ocppStatus): string
    {
        return match ($ocppStatus) {
            'Available' => 'Disponible',
            'Preparing', 'Charging', 'SuspendedEV', 'SuspendedEVSE', 'Finishing' => 'Occupee',
            'Faulted' => 'Defaut',
            'Unavailable' => 'HorsService',
            default => 'Deconnectee',
        };
    }
}
