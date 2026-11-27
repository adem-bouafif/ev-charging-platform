import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" },
});

// Attache automatiquement le token JWT à chaque requête
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si le serveur répond 401, le token est expiré/invalide — on nettoie et on recharge
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Évite une boucle si on est déjà sur la page login (pas de token)
      const token = localStorage.getItem("token");
      if (token) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        // Recharge la page pour retomber sur le login
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
