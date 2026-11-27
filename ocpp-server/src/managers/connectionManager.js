/**
 * ConnectionManager
 * -------------------
 * Garde en mémoire l'association entre l'identifiant d'une borne (chargePointId)
 * et sa connexion WebSocket active.
 *
 * C'est ce composant qui permet, quand le backend Laravel veut envoyer une commande
 * (ex: RemoteStartTransaction) à une borne précise, de retrouver le bon socket.
 *
 * Pour une version scalable multi-instance, remplacer la Map en mémoire par Redis
 * (ex: HSET connections <chargePointId> <instanceId>) + un pub/sub pour router
 * les commandes vers la bonne instance du serveur OCPP.
 */

class ConnectionManager {
  constructor() {
    /** @type {Map<string, import('ws').WebSocket>} */
    this.connections = new Map();
    /** @type {Map<string, { lastHeartbeat: Date, status: string }>} */
    this.state = new Map();
  }

  register(chargePointId, socket) {
    this.connections.set(chargePointId, socket);
    this.state.set(chargePointId, { lastHeartbeat: new Date(), status: "Connected" });
    console.log(`[ConnectionManager] Borne connectée: ${chargePointId}`);
  }

  unregister(chargePointId) {
    this.connections.delete(chargePointId);
    this.state.delete(chargePointId);
    console.log(`[ConnectionManager] Borne déconnectée: ${chargePointId}`);
  }

  getSocket(chargePointId) {
    return this.connections.get(chargePointId);
  }

  isConnected(chargePointId) {
    return this.connections.has(chargePointId);
  }

  touchHeartbeat(chargePointId) {
    const s = this.state.get(chargePointId);
    if (s) s.lastHeartbeat = new Date();
  }

  updateStatus(chargePointId, status) {
    const s = this.state.get(chargePointId);
    if (s) s.status = status;
  }

  listConnected() {
    return Array.from(this.connections.keys());
  }
}

// Singleton : un seul gestionnaire de connexions par instance du serveur
module.exports = new ConnectionManager();
