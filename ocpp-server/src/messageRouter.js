const handleBootNotification = require("./handlers/bootNotification");
const handleHeartbeat = require("./handlers/heartbeat");
const handleStatusNotification = require("./handlers/statusNotification");
const handleAuthorize = require("./handlers/authorize");
const { handleStartTransaction, handleStopTransaction } = require("./handlers/transaction");
const handleMeterValues = require("./handlers/meterValues");

/**
 * Table de routage : Action OCPP (envoyée par la borne) -> handler.
 * Pour ajouter un nouveau message OCPP, il suffit d'écrire un handler
 * dans src/handlers/ et de l'enregistrer ici.
 */
const routes = {
  BootNotification: handleBootNotification,
  Heartbeat: handleHeartbeat,
  StatusNotification: handleStatusNotification,
  Authorize: handleAuthorize,
  StartTransaction: handleStartTransaction,
  StopTransaction: handleStopTransaction,
  MeterValues: handleMeterValues,
};

/**
 * Traite un message CALL entrant et renvoie le payload de la réponse (CALLRESULT).
 * Lève une erreur si l'action n'est pas supportée -> gérée en CALLERROR par l'appelant.
 */
async function routeMessage(chargePointId, action, payload) {
  const handler = routes[action];
  if (!handler) {
    throw new Error(`Action OCPP non supportée: ${action}`);
  }
  return handler(chargePointId, payload);
}

module.exports = { routeMessage, routes };
