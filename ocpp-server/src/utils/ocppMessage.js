/**
 * OCPP 1.6J utilise un format JSON-RPC "maison" basé sur des tableaux :
 *
 * CALL       (borne -> serveur ou serveur -> borne) :
 *   [2, "uniqueId", "Action", { payload }]
 *
 * CALLRESULT (réponse à un CALL) :
 *   [3, "uniqueId", { payload }]
 *
 * CALLERROR  (erreur) :
 *   [4, "uniqueId", "errorCode", "errorDescription", {}]
 */

const MESSAGE_TYPE = {
  CALL: 2,
  CALLRESULT: 3,
  CALLERROR: 4,
};

function parseMessage(raw) {
  const data = JSON.parse(raw);
  const [messageType, uniqueId, ...rest] = data;

  if (messageType === MESSAGE_TYPE.CALL) {
    const [action, payload] = rest;
    return { messageType, uniqueId, action, payload };
  }
  if (messageType === MESSAGE_TYPE.CALLRESULT) {
    const [payload] = rest;
    return { messageType, uniqueId, payload };
  }
  if (messageType === MESSAGE_TYPE.CALLERROR) {
    const [errorCode, errorDescription, errorDetails] = rest;
    return { messageType, uniqueId, errorCode, errorDescription, errorDetails };
  }
  throw new Error(`Type de message OCPP inconnu: ${messageType}`);
}

function buildCallResult(uniqueId, payload) {
  return JSON.stringify([MESSAGE_TYPE.CALLRESULT, uniqueId, payload]);
}

function buildCallError(uniqueId, errorCode = "InternalError", errorDescription = "") {
  return JSON.stringify([MESSAGE_TYPE.CALLERROR, uniqueId, errorCode, errorDescription, {}]);
}

function buildCall(uniqueId, action, payload) {
  return JSON.stringify([MESSAGE_TYPE.CALL, uniqueId, action, payload]);
}

module.exports = { MESSAGE_TYPE, parseMessage, buildCallResult, buildCallError, buildCall };
