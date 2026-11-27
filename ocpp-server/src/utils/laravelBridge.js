/**
 * Pont synchrone entre le serveur OCPP et le backend métier Laravel.
 * Chaque événement OCPP reçu d'une borne est transmis à une route interne
 * (ex: POST /api/internal/ocpp/boot-notification), protégée par un token
 * partagé (pas le JWT utilisateur classique).
 *
 * NOTE: pour un stage, commencer en synchrone (plus simple à débugger).
 * Passer à une queue Redis uniquement si la démonstration de scalabilité
 * fait partie du périmètre.
 */

require("dotenv").config({ quiet: true });

const BASE_URL = process.env.LARAVEL_API_URL || "http://localhost:8000/api/internal";
const TOKEN = process.env.LARAVEL_API_TOKEN || "";

async function notify(eventType, data) {
  try {
    const response = await fetch(`${BASE_URL}/ocpp/${eventType}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${TOKEN}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      console.error(`[laravelBridge] ${eventType} -> HTTP ${response.status}`);
      return null;
    }

    return await response.json();
  } catch (err) {
    // Le serveur OCPP ne doit jamais planter si Laravel est indisponible.
    // On journalise et on laisse le handler appelant gérer un fallback.
    console.error(`[laravelBridge] Échec appel Laravel (${eventType}):`, err.message);
    return null;
  }
}

module.exports = { notify };
