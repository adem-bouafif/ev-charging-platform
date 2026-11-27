const laravelBridge = require("../utils/laravelBridge");

/**
 * Authorize : la borne demande si un badge RFID (idTag) est autorisé
 * à démarrer une session de recharge. La décision vient du backend Laravel
 * (vérification du badge, statut du compte, abonnement...).
 */
async function handleAuthorize(chargePointId, payload) {
  const { idTag } = payload;

  const result = await laravelBridge.notify("authorize", { chargePointId, idTag });

  // Fallback prudent si Laravel est injoignable : on refuse plutôt que d'accepter par défaut
  const status = result?.status || "Invalid";

  return { idTagInfo: { status } }; // status: Accepted | Blocked | Expired | Invalid
}

module.exports = handleAuthorize;
