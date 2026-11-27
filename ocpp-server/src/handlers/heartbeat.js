const connectionManager = require("../managers/connectionManager");

/**
 * Heartbeat : la borne signale périodiquement qu'elle est toujours en vie.
 * Permet aussi de détecter les déconnexions silencieuses (si plus de heartbeat
 * reçu depuis 2x l'interval négocié, on peut considérer la borne comme perdue).
 */
async function handleHeartbeat(chargePointId) {
  connectionManager.touchHeartbeat(chargePointId);
  return { currentTime: new Date().toISOString() };
}

module.exports = handleHeartbeat;
