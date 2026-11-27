<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Models\ChargePoint;
use App\Models\ChargingSession;
use App\Models\Payment;
use App\Models\RfidBadge;
use Illuminate\Http\Request;

/**
 * Reçoit les événements transmis par le serveur OCPP (Node.js).
 * Ces routes sont protégées par un token partagé (voir routes/api.php),
 * PAS par l'auth JWT utilisateur classique — communication service-à-service interne.
 */
class OcppEventController extends Controller
{
    public function bootNotification(Request $request)
    {
        $data = $request->validate([
            'chargePointId'    => 'required|string',
            'chargePointVendor' => 'nullable|string',
            'chargePointModel'  => 'nullable|string',
            'firmwareVersion'   => 'nullable|string',
        ]);

        $chargePoint = ChargePoint::firstOrCreate(
            ['reference' => $data['chargePointId']],
            [
                'nom'               => $data['chargePointId'],
                'numero_serie'      => $data['chargePointId'],
                'modele'            => $data['chargePointModel'] ?? 'inconnu',
                'fabricant'         => $data['chargePointVendor'] ?? 'inconnu',
                'version_ocpp'      => '1.6',
                'nombre_connecteurs' => 1,
            ]
        );

        $chargePoint->update([
            'version_firmware'  => $data['firmwareVersion'] ?? $chargePoint->version_firmware,
            'etat'              => 'Disponible',
            'dernier_heartbeat' => now(),
        ]);

        return response()->json(['status' => 'ok']);
    }

    public function statusNotification(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'status'        => 'required|string',
        ]);

        $newEtat = $this->mapStatus($data['status']);

        $chargePoint = ChargePoint::where('reference', $data['chargePointId'])->first();

        if ($chargePoint) {
            $oldEtat = $chargePoint->etat;
            $chargePoint->update(['etat' => $newEtat]);

            // Créer une alerte si l'état devient critique et qu'il a changé
            if (Alert::isCritical($newEtat) && $oldEtat !== $newEtat) {
                Alert::create([
                    'charge_point_id' => $chargePoint->id,
                    'type'            => Alert::typeFromEtat($newEtat),
                    'message'         => Alert::messageFromEtat($chargePoint->nom, $newEtat),
                    'etat_precedent'  => $oldEtat,
                    'etat_nouveau'    => $newEtat,
                    'lue'             => false,
                ]);
            }

            // Résoudre les alertes ouvertes si la borne revient en état normal
            if (!Alert::isCritical($newEtat) && Alert::isCritical($oldEtat ?? '')) {
                Alert::where('charge_point_id', $chargePoint->id)
                    ->whereNull('resolue_le')
                    ->update(['resolue_le' => now(), 'lue' => true]);
            }
        }

        return response()->json(['status' => 'ok']);
    }

    public function authorize(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'idTag'         => 'required|string',
        ]);

        $badge = RfidBadge::where('code', $data['idTag'])->first();
        $status = ($badge && $badge->isValid()) ? 'Accepted' : 'Invalid';

        return response()->json(['status' => $status]);
    }

    public function startTransaction(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'connectorId'   => 'required|integer',
            'idTag'         => 'required|string',
            'meterStart'    => 'required|integer',
        ]);

        $chargePoint = ChargePoint::where('reference', $data['chargePointId'])->first();

        if (!$chargePoint) {
            return response()->json(['error' => 'Borne inconnue'], 404);
        }

        // Générer un transactionId unique
        do {
            $transactionId = rand(100000, 9999999);
        } while (ChargingSession::where('transaction_id', $transactionId)->exists());

        ChargingSession::create([
            'charge_point_id' => $chargePoint->id,
            'transaction_id'  => $transactionId,
            'connector_id'    => $data['connectorId'],
            'id_tag'          => $data['idTag'],
            'meter_start'     => $data['meterStart'],
            'statut'          => 'en_cours',
            'debut_charge'    => now(),
        ]);

        return response()->json(['transactionId' => $transactionId]);
    }

    public function stopTransaction(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'transactionId' => 'required|integer',
            'meterStop'     => 'required|integer',
        ]);

        $session = ChargingSession::where('transaction_id', $data['transactionId'])->first();

        if ($session) {
            $session->update([
                'meter_stop' => $data['meterStop'],
                'statut'     => 'terminee',
                'fin_charge' => now(),
            ]);

            // Auto-generate payment if no payment exists yet for this session
            if (!Payment::where('charging_session_id', $session->id)->exists()) {
                $chargePoint = ChargePoint::with('tariff')
                    ->find($session->charge_point_id);

                $energyKwh = round(($data['meterStop'] - $session->meter_start) / 1000, 3);
                $duration  = $session->debut_charge
                    ? (int) $session->debut_charge->diffInMinutes(now())
                    : 0;

                $tariff  = $chargePoint?->tariff;
                $montant = $tariff
                    ? $tariff->calculateCost($energyKwh, $duration)
                    : 0.00;

                Payment::create([
                    'charging_session_id' => $session->id,
                    'charge_point_id'     => $session->charge_point_id,
                    'tariff_id'           => $tariff?->id,
                    'id_tag'              => $session->id_tag,
                    'energie_kwh'         => $energyKwh,
                    'duree_minutes'       => $duration,
                    'montant'             => $montant,
                    'devise'              => $tariff?->devise ?? 'EUR',
                    'statut'              => $montant > 0 ? 'en_attente' : 'paye',
                    'paye_le'             => $montant == 0 ? now() : null,
                ]);
            }
        }

        return response()->json(['status' => 'ok']);
    }

    public function meterValues(Request $request)
    {
        $data = $request->validate([
            'chargePointId' => 'required|string',
            'transactionId' => 'sometimes|integer',
            'meterValue'    => 'required|array',
        ]);

        $chargePoint = ChargePoint::where('reference', $data['chargePointId'])->first();

        $session = null;
        if (!empty($data['transactionId'])) {
            $session = ChargingSession::where('charge_point_id', $chargePoint?->id)
                ->where('transaction_id', $data['transactionId'])
                ->first();
        }

        if (!$session && $chargePoint) {
            $session = ChargingSession::where('charge_point_id', $chargePoint->id)
                ->where('statut', 'en_cours')
                ->latest('debut_charge')
                ->first();
        }

        if ($session) {
            $latestValue = null;

            foreach ($data['meterValue'] as $entry) {
                foreach ($entry['sampledValue'] ?? [] as $sample) {
                    $value = $sample['value'] ?? null;
                    if ($value !== null && is_numeric((string) $value)) {
                        $latestValue = (int) round((float) $value);
                    }
                }
            }

            if ($latestValue !== null) {
                $session->update([
                    'last_meter_value' => $latestValue,
                    'meter_stop' => $latestValue,
                ]);
            }
        }

        return response()->json(['status' => 'ok']);
    }

    private function mapStatus(string $ocppStatus): string
    {
        return match ($ocppStatus) {
            'Available'                                                          => 'Disponible',
            'Preparing', 'Charging', 'SuspendedEV', 'SuspendedEVSE', 'Finishing' => 'Occupee',
            'Faulted'                                                            => 'Defaut',
            'Unavailable'                                                        => 'HorsService',
            default                                                              => 'Deconnectee',
        };
    }
}
