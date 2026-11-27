const laravelBridge = require("../utils/laravelBridge");

/**
 * BootNotification : la borne envoie ses infos (modèle, fabricant, firmware...)
 * quand elle démarre ou redémarre. Le serveur doit répondre avec un statut
 * (Accepted/Pending/Rejected), un interval de heartbeat et l'heure serveur.
 */
async function handleBootNotification(chargePointId, payload) {
  console.log(`[BootNotification] ${chargePointId}`, payload);

  // Transmet au backend Laravel pour enregistrer/mettre à jour la borne en base
  await laravelBridge.notify("boot-notification", { chargePointId, ...payload });

  return {
    status: "Accepted",
    currentTime: new Date().toISOString(),
    interval: 30, // secondes entre chaque Heartbeat attendu
  };
}

module.exports = handleBootNotification;
