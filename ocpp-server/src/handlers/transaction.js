const laravelBridge = require("../utils/laravelBridge");

/**
 * StartTransaction : la borne confirme le début d'une session de recharge
 * (après un Authorize accepté). Laravel crée la session en base et renvoie
 * un transactionId que la borne réutilisera pour StopTransaction/MeterValues.
 */
async function handleStartTransaction(chargePointId, payload) {
  const { connectorId, idTag, meterStart, timestamp } = payload;

  const result = await laravelBridge.notify("start-transaction", {
    chargePointId,
    connectorId,
    idTag,
    meterStart,
    timestamp,
  });

  return {
    transactionId: result?.transactionId ?? Date.now(), // fallback local si Laravel injoignable
    idTagInfo: { status: "Accepted" },
  };
}

/**
 * StopTransaction : la borne signale la fin de la session, avec le relevé
 * final du compteur (meterStop). Laravel calcule l'énergie consommée et le prix.
 */
async function handleStopTransaction(chargePointId, payload) {
  const { transactionId, meterStop, timestamp, reason } = payload;

  await laravelBridge.notify("stop-transaction", {
    chargePointId,
    transactionId,
    meterStop,
    timestamp,
    reason,
  });

  return { idTagInfo: { status: "Accepted" } };
}

module.exports = { handleStartTransaction, handleStopTransaction };
