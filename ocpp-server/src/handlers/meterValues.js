const laravelBridge = require("../utils/laravelBridge");

/**
 * MeterValues : la borne envoie périodiquement des relevés du compteur
 * (énergie, puissance, courant...) pendant une session en cours.
 * Utile pour afficher la progression de charge en temps réel côté dashboard.
 */
async function handleMeterValues(chargePointId, payload) {
  const { connectorId, transactionId, meterValue } = payload;

  await laravelBridge.notify("meter-values", {
    chargePointId,
    connectorId,
    transactionId,
    meterValue,
  });

  return {};
}

module.exports = handleMeterValues;
