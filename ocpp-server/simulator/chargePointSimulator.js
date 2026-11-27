/**
 * Simulateur minimal de borne OCPP 1.6J.
 * Joue le scénario : BootNotification -> StatusNotification -> Authorize
 *                     -> StartTransaction -> MeterValues -> StopTransaction
 *
 * Usage: node simulator/chargePointSimulator.js [chargePointId]
 */
const WebSocket = require("ws");

const chargePointId = process.argv[2] || "CP-SIMU-001";
const url = `ws://localhost:${process.env.PORT || 9000}/ocpp/${chargePointId}`;
const ws = new WebSocket(url);

// Badge qui existe dans la DB (RfidBadgeSeeder)
const TEST_BADGE = "BADGE-TEST-002";

let msgCounter = 0;
let transactionId = null; // sera rempli par la réponse StartTransaction

// Map uniqueId -> action pour interpréter les réponses
const pendingCalls = {};

const nextId = () => `sim-${Date.now()}-${msgCounter++}`;

function sendCall(action, payload) {
  const uniqueId = nextId();
  pendingCalls[uniqueId] = action;
  const message = JSON.stringify([2, uniqueId, action, payload]);
  console.log(`-> ${action}`, payload);
  ws.send(message);
  return uniqueId;
}

ws.on("open", () => {
  console.log(`[Simulator] Connecté en tant que ${chargePointId}`);

  // 1. Boot
  sendCall("BootNotification", {
    chargePointVendor: "SimuVendor",
    chargePointModel: "SimuModel-X",
    firmwareVersion: "1.0.0",
  });

  // 2. Status → Available
  setTimeout(() => sendCall("StatusNotification", {
    connectorId: 1,
    status: "Available",
    errorCode: "NoError",
  }), 500);

  // 3. Authorize
  setTimeout(() => sendCall("Authorize", { idTag: TEST_BADGE }), 1000);

  // 4. StartTransaction (réponse capturée dans ws.on("message") pour récupérer transactionId)
  setTimeout(() => sendCall("StartTransaction", {
    connectorId: 1,
    idTag: TEST_BADGE,
    meterStart: 0,
    timestamp: new Date().toISOString(),
  }), 1500);

  // 5. Status → Charging
  setTimeout(() => sendCall("StatusNotification", {
    connectorId: 1,
    status: "Charging",
    errorCode: "NoError",
  }), 2000);

  // 6. MeterValues (utilise transactionId récupéré dynamiquement)
  setTimeout(() => {
    sendCall("MeterValues", {
      connectorId: 1,
      transactionId: transactionId ?? 0,
      meterValue: [{
        timestamp: new Date().toISOString(),
        sampledValue: [{ value: "1500", unit: "Wh", measurand: "Energy.Active.Import.Register" }],
      }],
    });
  }, 3500);

  // 7. StopTransaction
  setTimeout(() => {
    sendCall("StopTransaction", {
      transactionId: transactionId ?? 0,
      meterStop: 3000,
      timestamp: new Date().toISOString(),
      reason: "Local",
    });
  }, 5000);

  // 8. Status → Available
  setTimeout(() => sendCall("StatusNotification", {
    connectorId: 1,
    status: "Available",
    errorCode: "NoError",
  }), 5500);
});

ws.on("message", (raw) => {
  console.log("<-", raw.toString());
  try {
    const msg = JSON.parse(raw.toString());
    // CALLRESULT: [3, uniqueId, payload]
    if (msg[0] === 3) {
      const uniqueId = msg[1];
      const payload  = msg[2];
      const action   = pendingCalls[uniqueId];

      if (action === "StartTransaction" && payload?.transactionId) {
        transactionId = payload.transactionId;
        console.log(`[Simulator] transactionId reçu: ${transactionId}`);
      }

      if (action === "Authorize") {
        const status = payload?.idTagInfo?.status;
        console.log(`[Simulator] Authorize → ${status}`);
        if (status !== "Accepted") {
          console.warn(`[Simulator] ⚠️  Badge "${TEST_BADGE}" refusé (${status}). Vérifiez la DB.`);
        }
      }
    }
  } catch (_) {
    // message non JSON, ignore
  }
});

ws.on("close", () => console.log("[Simulator] Déconnecté"));
ws.on("error", (err) => console.error("[Simulator] Erreur:", err.message));
