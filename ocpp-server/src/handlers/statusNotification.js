const connectionManager = require("../managers/connectionManager");
const laravelBridge = require("../utils/laravelBridge");

/**
 * StatusNotification : la borne (ou un de ses connecteurs) change d'état
 * (Available, Preparing, Charging, Faulted, Unavailable...).
 * On répercute ce changement en base via Laravel, et vers le dashboard
 * temps réel (géré côté Laravel Reverb/Pusher).
 */
async function handleStatusNotification(chargePointId, payload) {
  const { connectorId, status, errorCode } = payload;

  connectionManager.updateStatus(chargePointId, status);

  await laravelBridge.notify("status-notification", {
    chargePointId,
    connectorId,
    status,
    errorCode,
  });

  return {}; // CALLRESULT vide attendu par la spec OCPP 1.6
}

module.exports = handleStatusNotification;
