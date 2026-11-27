require("dotenv").config({ quiet: true });
const { WebSocketServer } = require("ws");
const connectionManager = require("./managers/connectionManager");
const { routeMessage } = require("./messageRouter");
const { parseMessage, buildCallResult, buildCallError, MESSAGE_TYPE } = require("./utils/ocppMessage");

const PORT = process.env.PORT || 9000;

// Les bornes se connectent sur ws://host:port/<chargePointId>
// C'est la convention OCPP-J : l'identifiant de la borne est dans le chemin de l'URL.
const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (socket, request) => {
  const chargePointId = extractChargePointId(request.url);

  if (!chargePointId) {
    console.warn("[Server] Connexion refusée: pas de chargePointId dans l'URL");
    socket.close(1008, "chargePointId manquant");
    return;
  }

  connectionManager.register(chargePointId, socket);

  socket.on("message", async (raw) => {
    let parsed;
    try {
      parsed = parseMessage(raw.toString());
    } catch (err) {
      console.error(`[Server] Message OCPP invalide de ${chargePointId}:`, err.message);
      return;
    }

    if (parsed.messageType !== MESSAGE_TYPE.CALL) {
      // On ne traite ici que les CALL initiés par la borne.
      // Les CALLRESULT/CALLERROR en réponse à des commandes serveur->borne
      // seraient à traiter séparément (ex: RemoteStartTransaction).
      return;
    }

    const { uniqueId, action, payload } = parsed;

    try {
      const resultPayload = await routeMessage(chargePointId, action, payload);
      socket.send(buildCallResult(uniqueId, resultPayload));
    } catch (err) {
      console.error(`[Server] Erreur traitement ${action} pour ${chargePointId}:`, err.message);
      socket.send(buildCallError(uniqueId, "NotSupported", err.message));
    }
  });

  socket.on("close", () => {
    connectionManager.unregister(chargePointId);
  });

  socket.on("error", (err) => {
    console.error(`[Server] Erreur socket ${chargePointId}:`, err.message);
  });
});

function extractChargePointId(url) {
  // ex: /ocpp/CP-001 -> "CP-001"
  const parts = url.split("/").filter(Boolean);
  return parts[parts.length - 1] || null;
}

console.log(`[Server] Serveur OCPP démarré sur ws://localhost:${PORT}`);
