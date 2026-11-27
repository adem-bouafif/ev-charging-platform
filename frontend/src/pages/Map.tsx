import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import apiClient from "../api/client";
import type { ChargePoint } from "../types/chargePoint";

// ── Fix Leaflet default icon paths broken by Vite bundling ──
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

async function fetchChargePoints(): Promise<ChargePoint[]> {
  const { data } = await apiClient.get("/charge-points");
  return data;
}

// ── Colored SVG marker per status ──
const statusColors: Record<string, { fill: string; label: string }> = {
  Disponible:  { fill: "#10b981", label: "Disponible" },
  Occupee:     { fill: "#3b82f6", label: "En charge" },
  HorsService: { fill: "#ef4444", label: "Hors service" },
  Maintenance: { fill: "#f97316", label: "Maintenance" },
  Deconnectee: { fill: "#9ca3af", label: "Déconnectée" },
  Defaut:      { fill: "#ec4899", label: "Défaut" },
};

const statusClassName: Record<string, string> = {
  Disponible:  "disponible",
  Occupee:     "occupee",
  HorsService: "horsservice",
  Maintenance: "maintenance",
  Deconnectee: "deconnectee",
  Defaut:      "defaut",
};

function makeIcon(etat: string): L.DivIcon {
  const color = statusColors[etat]?.fill ?? "#9ca3af";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 28 38">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 24 14 24S28 24.5 28 14C28 6.268 21.732 0 14 0z"
        fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="6" fill="white" opacity="0.9"/>
      <text x="14" y="18" text-anchor="middle" font-size="9" font-weight="bold" fill="${color}">⚡</text>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -40],
  });
}

// Auto-fit map bounds to all markers
function FitBounds({ points }: { points: ChargePoint[] }) {
  const map = useMap();
  const mapped = points.filter((cp) => cp.latitude && cp.longitude);
  if (mapped.length > 0) {
    const bounds = L.latLngBounds(
      mapped.map((cp) => [cp.latitude, cp.longitude] as [number, number])
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }
  return null;
}

const DEFAULT_CENTER: [number, number] = [48.8566, 2.3522]; // Paris
const DEFAULT_ZOOM = 6;

export default function Map() {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const { data: chargePoints, isLoading } = useQuery({
    queryKey: ["charge-points"],
    queryFn: fetchChargePoints,
    refetchInterval: 15000,
  });

  const withCoords = (chargePoints ?? []).filter(
    (cp) => cp.latitude && cp.longitude
  );

  const filtered =
    selectedStatus === "all"
      ? withCoords
      : withCoords.filter((cp) => cp.etat === selectedStatus);

  const noCoords = (chargePoints ?? []).filter(
    (cp) => !cp.latitude || !cp.longitude
  ).length;

  // Stat counts
  const counts = (chargePoints ?? []).reduce<Record<string, number>>((acc, cp) => {
    acc[cp.etat] = (acc[cp.etat] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">🗺️</div>
          <div className="stat-info">
            <div className="stat-value">{chargePoints?.length ?? "—"}</div>
            <div className="stat-label">Bornes totales</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📍</div>
          <div className="stat-info">
            <div className="stat-value">{withCoords.length}</div>
            <div className="stat-label">Géolocalisées</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">{noCoords}</div>
            <div className="stat-label">Sans coordonnées</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">🔴</div>
          <div className="stat-info">
            <div className="stat-value">
              {(counts["HorsService"] ?? 0) + (counts["Defaut"] ?? 0)}
            </div>
            <div className="stat-label">Hors service / Défaut</div>
          </div>
        </div>
      </div>

      {/* Map card */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Carte du réseau</div>
            <div className="content-card-sub">
              {filtered.length} borne{filtered.length !== 1 ? "s" : ""} affichée{filtered.length !== 1 ? "s" : ""}
              {noCoords > 0 && ` · ${noCoords} sans coordonnées (non affichée${noCoords > 1 ? "s" : ""})`}
            </div>
          </div>

          {/* Status filter pills */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              onClick={() => setSelectedStatus("all")}
              style={{
                padding: "5px 14px",
                borderRadius: 20,
                border: "none",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 12,
                background: selectedStatus === "all" ? "#6366f1" : "#f0f2f5",
                color: selectedStatus === "all" ? "white" : "#6b7280",
                transition: "all 0.15s",
              }}
            >
              Tous ({withCoords.length})
            </button>
            {Object.entries(statusColors).map(([status, cfg]) => {
              const count = withCoords.filter((cp) => cp.etat === status).length;
              if (count === 0) return null;
              return (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  style={{
                    padding: "5px 14px",
                    borderRadius: 20,
                    border: `2px solid ${selectedStatus === status ? cfg.fill : "transparent"}`,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 12,
                    background: selectedStatus === status ? cfg.fill + "20" : "#f0f2f5",
                    color: selectedStatus === status ? cfg.fill : "#6b7280",
                    transition: "all 0.15s",
                  }}
                >
                  {cfg.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ position: "relative" }}>
          {isLoading && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 1000,
              background: "rgba(255,255,255,0.7)",
              display: "flex", alignItems: "center", justifyContent: "center",
              borderRadius: "0 0 16px 16px",
            }}>
              <div style={{ color: "#6366f1", fontWeight: 600 }}>Chargement de la carte…</div>
            </div>
          )}

          <MapContainer
            center={DEFAULT_CENTER}
            zoom={DEFAULT_ZOOM}
            style={{ height: 520, width: "100%", borderRadius: "0 0 16px 16px" }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filtered.length > 0 && <FitBounds points={filtered} />}

            {filtered.map((cp) => (
              <Marker
                key={cp.id}
                position={[cp.latitude, cp.longitude]}
                icon={makeIcon(cp.etat)}
              >
                <Popup minWidth={220} maxWidth={280}>
                  <div style={{ fontFamily: "'Segoe UI', sans-serif" }}>
                    {/* Header */}
                    <div style={{
                      display: "flex", alignItems: "center", gap: 8,
                      marginBottom: 10,
                    }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "white", fontSize: 16, flexShrink: 0,
                      }}>⚡</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>
                          {cp.nom}
                        </div>
                        <div style={{ fontSize: 11, color: "#9ca3af" }}>{cp.reference}</div>
                      </div>
                    </div>

                    {/* Status */}
                    <div style={{ marginBottom: 8 }}>
                      <span className={`status-badge ${statusClassName[cp.etat] ?? "deconnectee"}`}>
                        {statusColors[cp.etat]?.label ?? cp.etat}
                      </span>
                    </div>

                    {/* Details */}
                    <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.8 }}>
                      {cp.adresse && (
                        <div>📍 {cp.adresse}</div>
                      )}
                      <div>🔌 {cp.modele} — {cp.fabricant}</div>
                      {cp.puissance > 0 && (
                        <div>⚡ <strong style={{ color: "#6366f1" }}>{cp.puissance} kW</strong></div>
                      )}
                      <div>🔗 {cp.nombreConnecteurs} connecteur{cp.nombreConnecteurs > 1 ? "s" : ""}</div>
                      <div style={{ fontSize: 11, marginTop: 4, color: "#b0b8c8" }}>
                        OCPP {cp.versionOcpp}
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Bornes without coordinates */}
      {noCoords > 0 && (
        <div className="content-card" style={{ marginTop: 20 }}>
          <div className="content-card-header">
            <div>
              <div className="content-card-title">Bornes sans coordonnées GPS</div>
              <div className="content-card-sub">
                Ajoutez latitude/longitude via "Modifier" pour les faire apparaître sur la carte
              </div>
            </div>
          </div>
          <div style={{ padding: "12px 24px 20px", display: "flex", flexWrap: "wrap", gap: 10 }}>
            {(chargePoints ?? [])
              .filter((cp) => !cp.latitude || !cp.longitude)
              .map((cp) => (
                <div key={cp.id} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "#fafbfc", border: "1px solid #e8ecf0",
                  borderRadius: 10, padding: "8px 14px",
                }}>
                  <span style={{ fontSize: 16 }}>📍</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#1a1a2e" }}>{cp.nom}</div>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>{cp.reference}</div>
                  </div>
                  <span className={`status-badge ${statusClassName[cp.etat] ?? "deconnectee"}`}
                    style={{ marginLeft: 4 }}>
                    {statusColors[cp.etat]?.label ?? cp.etat}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </>
  );
}
