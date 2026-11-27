import { useState, useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { notification } from "antd";
import { AuthProvider, useAuth } from "./context/AuthContext";
import apiClient from "./api/client";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Sessions from "./pages/Sessions";
import RfidBadges from "./pages/RfidBadges";
import Map from "./pages/Map";
import Alerts from "./pages/Alerts";
import Tariffs from "./pages/Tariffs";
import Payments from "./pages/Payments";
import Maintenance from "./pages/Maintenance";
import Vehicles from "./pages/Vehicles";
import AuditLogs from "./pages/AuditLogs";
import Firmware from "./pages/Firmware";
import ProfileModal from "./components/ProfileModal";

const queryClient = new QueryClient();

type Page = "dashboard" | "map" | "sessions" | "rfid" | "alerts" | "tariffs" | "payments" | "maintenance" | "vehicles" | "audit-logs" | "firmware" | "users";

const pageConfig: Record<Page, { title: string; subtitle: string }> = {
  dashboard: { title: "Bornes de recharge",     subtitle: "Supervision et gestion du réseau OCPP" },
  map:       { title: "Carte interactive",        subtitle: "Localisation en temps réel du réseau" },
  sessions:  { title: "Sessions de recharge",     subtitle: "Historique et suivi des sessions OCPP" },
  rfid:      { title: "Badges RFID",              subtitle: "Gestion des badges d'accès aux bornes" },
  alerts:    { title: "Alertes",                  subtitle: "Supervision des incidents du réseau" },
  tariffs:   { title: "Tarification",             subtitle: "Grilles tarifaires et assignation aux bornes" },
  payments:  { title: "Paiements",                subtitle: "Historique et gestion des paiements de recharge" },
  maintenance: { title: "Maintenance",            subtitle: "Suivi et résolution des interventions réseau" },
  vehicles:  { title: "Mes véhicules",            subtitle: "Gestion des véhicules personnels" },
  "audit-logs": { title: "Journal d'audit",       subtitle: "Traçabilité complète des modifications" },
  firmware:  { title: "Gestion Firmware",         subtitle: "Téléversement, déploiement et historique" },
  users:     { title: "Gestion des utilisateurs", subtitle: "Administration des accès et des rôles" },
};

async function fetchUnreadCount(): Promise<number> {
  const { data } = await apiClient.get("/alerts/unread-count");
  return data.count;
}

function AlertBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span style={{
      marginLeft: "auto",
      background: "#ef4444", color: "white",
      fontSize: 10, fontWeight: 700,
      padding: "2px 7px", borderRadius: 10,
      minWidth: 18, textAlign: "center",
      animation: "pulse 2s infinite",
    }}>
      {count > 99 ? "99+" : count}
    </span>
  );
}

function AlertHeaderBadge({ onClickAlerts }: { onClickAlerts: () => void }) {
  const { data: count = 0 } = useQuery({
    queryKey: ["alert-unread"],
    queryFn: fetchUnreadCount,
    refetchInterval: 20000,
  });
  if (count === 0) return null;
  return (
    <button onClick={onClickAlerts} style={{
      display: "flex", alignItems: "center", gap: 8,
      background: "#fef2f2", border: "1px solid #fecaca",
      borderRadius: 10, padding: "8px 16px", cursor: "pointer",
      color: "#ef4444", fontWeight: 600, fontSize: 13,
      animation: "pulse 2s infinite",
    }}>
      🔔 {count} alerte{count > 1 ? "s" : ""} active{count > 1 ? "s" : ""}
    </button>
  );
}

function Sidebar({
  page, setPage,
}: {
  page: Page;
  setPage: (p: Page) => void;
}) {
  const { user, logout, can } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const prevCountRef = useRef<number>(0);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["alert-unread"],
    queryFn: fetchUnreadCount,
    refetchInterval: 20000,
    enabled: can("alerts.view"),
  });

  // Toast on new alerts
  useEffect(() => {
    if (unreadCount > prevCountRef.current && prevCountRef.current !== 0) {
      const n = unreadCount - prevCountRef.current;
      notification.error({
        message: "Nouvelle alerte réseau",
        description: `${n} nouvelle${n > 1 ? "s" : ""} alerte${n > 1 ? "s" : ""} détectée${n > 1 ? "s" : ""}.`,
        placement: "topRight",
        duration: 6,
        onClick: () => setPage("alerts"),
        style: { cursor: "pointer" },
      });
    }
    prevCountRef.current = unreadCount;
  }, [unreadCount, setPage]);

  return (
    <>
      <aside className="sidebar">
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">⚡</div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-name">EV Charge</span>
            <span className="sidebar-brand-sub">Platform OCPP</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>

          {can("charge_points.view") && (
            <button className={`sidebar-item ${page === "dashboard" ? "active" : ""}`} onClick={() => setPage("dashboard")}>
              <span className="sidebar-item-icon">⚡</span> Bornes de recharge
            </button>
          )}
          {can("charge_points.view") && (
            <button className={`sidebar-item ${page === "map" ? "active" : ""}`} onClick={() => setPage("map")}>
              <span className="sidebar-item-icon">🗺️</span> Carte interactive
            </button>
          )}
          {can("sessions.view") && (
            <button className={`sidebar-item ${page === "sessions" ? "active" : ""}`} onClick={() => setPage("sessions")}>
              <span className="sidebar-item-icon">📊</span> Sessions de recharge
            </button>
          )}
          {can("rfid.view") && (
            <button className={`sidebar-item ${page === "rfid" ? "active" : ""}`} onClick={() => setPage("rfid")}>
              <span className="sidebar-item-icon">🏷️</span> Badges RFID
            </button>
          )}
          {can("alerts.view") && (
            <button className={`sidebar-item ${page === "alerts" ? "active" : ""}`} onClick={() => setPage("alerts")}>
              <span className="sidebar-item-icon">🔔</span>
              Alertes
              <AlertBadge count={unreadCount} />
            </button>
          )}
          {can("tariffs.view") && (
            <button className={`sidebar-item ${page === "tariffs" ? "active" : ""}`} onClick={() => setPage("tariffs")}>
              <span className="sidebar-item-icon">💶</span> Tarification
            </button>
          )}
          {can("payments.view") && (
            <button className={`sidebar-item ${page === "payments" ? "active" : ""}`} onClick={() => setPage("payments")}>
              <span className="sidebar-item-icon">💳</span> Paiements
            </button>
          )}
          {can("maintenance.view") && (
            <button className={`sidebar-item ${page === "maintenance" ? "active" : ""}`} onClick={() => setPage("maintenance")}>
              <span className="sidebar-item-icon">🔧</span> Maintenance
            </button>
          )}
          <button className={`sidebar-item ${page === "vehicles" ? "active" : ""}`} onClick={() => setPage("vehicles")}>
            <span className="sidebar-item-icon">🚗</span> Mes véhicules
          </button>
          {can("users.view") && (
            <button className={`sidebar-item ${page === "users" ? "active" : ""}`} onClick={() => setPage("users")}>
              <span className="sidebar-item-icon">👥</span> Utilisateurs
            </button>
          )}
          {can("audit.view") && (
            <button className={`sidebar-item ${page === "audit-logs" ? "active" : ""}`} onClick={() => setPage("audit-logs")}>
              <span className="sidebar-item-icon">📋</span> Journal d'audit
            </button>
          )}
          {can("firmware.view") && (
            <button className={`sidebar-item ${page === "firmware" ? "active" : ""}`} onClick={() => setPage("firmware")}>
              <span className="sidebar-item-icon">💾</span> Firmware
            </button>
          )}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          {/* Clickable user card → opens profile modal */}
          <button
            className="sidebar-user"
            onClick={() => setProfileOpen(true)}
            style={{
              cursor: "pointer", border: "none", width: "100%",
              textAlign: "left", transition: "background 0.15s",
            }}
            title="Modifier mon profil"
          >
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name ?? "Utilisateur"}</div>
              <div className="sidebar-user-role">{user?.role?.nom ?? user?.email ?? ""}</div>
            </div>
            <span style={{ marginLeft: "auto", color: "#9ca3af", fontSize: 12 }}>✏️</span>
          </button>
          <button className="logout-btn" onClick={logout}>
            <span>🚪</span> Déconnexion
          </button>
        </div>
      </aside>

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}

function AppContent() {
  const { token, can } = useAuth();
  const [page, setPage] = useState<Page>("dashboard");

  if (!token) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  const accessible: Page[] = [];
  if (can("charge_points.view")) { accessible.push("dashboard"); accessible.push("map"); }
  if (can("sessions.view"))       accessible.push("sessions");
  if (can("rfid.view"))           accessible.push("rfid");
  if (can("alerts.view"))         accessible.push("alerts");
  if (can("tariffs.view"))        accessible.push("tariffs");
  if (can("payments.view"))       accessible.push("payments");
  if (can("maintenance.view"))    accessible.push("maintenance");
  accessible.push("vehicles");
  if (can("users.view"))          accessible.push("users");
  if (can("audit.view"))          accessible.push("audit-logs");
  if (can("firmware.view"))       accessible.push("firmware");

  const activePage: Page = accessible.includes(page) ? page : accessible[0] ?? "dashboard";

  return (
    <div className="app-layout">
      <Sidebar page={activePage} setPage={setPage} />
      <div className="main-content">
        <header className="page-header">
          <div className="page-header-left">
            <div className="page-title">{pageConfig[activePage].title}</div>
            <div className="page-subtitle">{pageConfig[activePage].subtitle}</div>
          </div>
          {can("alerts.view") && (
            <AlertHeaderBadge onClickAlerts={() => setPage("alerts")} />
          )}
        </header>
        <div className="page-body">
          {activePage === "dashboard" && <Dashboard />}
          {activePage === "map"       && <Map />}
          {activePage === "sessions"  && <Sessions />}
          {activePage === "rfid"      && <RfidBadges />}
          {activePage === "alerts"    && <Alerts />}
          {activePage === "tariffs"   && <Tariffs />}
          {activePage === "payments"  && <Payments />}
          {activePage === "maintenance" && <Maintenance />}
          {activePage === "vehicles"  && <Vehicles />}
          {activePage === "audit-logs" && <AuditLogs />}
          {activePage === "firmware" && <Firmware />}
          {activePage === "users"     && <Users />}
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
