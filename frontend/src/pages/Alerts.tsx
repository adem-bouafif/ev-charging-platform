import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Tooltip, Select, message as antMessage } from "antd";
import dayjs from "dayjs";
import apiClient from "../api/client";
import type { Alert, AlertPaginated, AlertStats } from "../types/alert";

async function fetchStats(): Promise<AlertStats> {
  const { data } = await apiClient.get("/alerts/stats");
  return data;
}

async function fetchAlerts(page: number, filter: string): Promise<AlertPaginated> {
  const params: Record<string, string | number> = { page };
  if (filter === "non_lues") params.lue = "0";
  if (filter === "resolues") params.resolue = "true";
  if (filter === "actives")  params.resolue = "false";
  const { data } = await apiClient.get("/alerts", { params });
  return data;
}

const etatConfig: Record<string, { label: string; className: string }> = {
  Defaut:      { label: "Défaut",       className: "defaut" },
  HorsService: { label: "Hors service", className: "horsservice" },
  Deconnectee: { label: "Déconnectée",  className: "deconnectee" },
  Disponible:  { label: "Disponible",   className: "disponible" },
  Occupee:     { label: "En charge",    className: "occupee" },
  Maintenance: { label: "Maintenance",  className: "maintenance" },
};

const typeIcon: Record<string, string> = {
  etat_defaut:      "⚠️",
  etat_hors_service: "🔴",
  deconnexion:      "📡",
  etat_inconnu:     "❓",
};

export default function Alerts() {
  const queryClient = useQueryClient();
  const [page, setPage]     = useState(1);
  const [filter, setFilter] = useState("all");

  const { data: stats } = useQuery({
    queryKey: ["alert-stats"],
    queryFn: fetchStats,
    refetchInterval: 20000,
  });

  const { data: alertsData, isLoading } = useQuery({
    queryKey: ["alerts", page, filter],
    queryFn: () => fetchAlerts(page, filter),
    refetchInterval: 20000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiClient.patch(`/alerts/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["alert-stats"] });
      queryClient.invalidateQueries({ queryKey: ["alert-unread"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => apiClient.patch("/alerts/read-all"),
    onSuccess: () => {
      antMessage.success("Toutes les alertes marquées comme lues");
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["alert-stats"] });
      queryClient.invalidateQueries({ queryKey: ["alert-unread"] });
    },
  });

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon red">🔔</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.non_lues ?? "—"}</div>
            <div className="stat-label">Non lues</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.actives ?? "—"}</div>
            <div className="stat-label">Alertes actives</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.resolues ?? "—"}</div>
            <div className="stat-label">Résolues</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📋</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.total ?? "—"}</div>
            <div className="stat-label">Total</div>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Historique des alertes</div>
            <div className="content-card-sub">
              {alertsData?.total ?? 0} alerte{(alertsData?.total ?? 0) !== 1 ? "s" : ""} · Rafraîchissement auto toutes les 20s
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Select
              value={filter}
              style={{ width: 170 }}
              onChange={(v) => { setFilter(v); setPage(1); }}
              options={[
                { value: "all",      label: "Toutes" },
                { value: "non_lues", label: "Non lues" },
                { value: "actives",  label: "Actives" },
                { value: "resolues", label: "Résolues" },
              ]}
            />
            {(stats?.non_lues ?? 0) > 0 && (
              <Button
                onClick={() => markAllMutation.mutate()}
                loading={markAllMutation.isPending}
                style={{
                  borderRadius: 8, fontWeight: 600,
                  border: "1px solid #6366f1", color: "#6366f1",
                }}
              >
                ✓ Tout marquer lu
              </Button>
            )}
          </div>
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={alertsData?.data}
            pagination={{
              current: page,
              pageSize: 30,
              total: alertsData?.total,
              onChange: setPage,
              showSizeChanger: false,
            }}
            rowClassName={(record: Alert) =>
              !record.lue && !record.resolue_le ? "alert-row-unread" : ""
            }
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">🔔</div>
                  <div className="empty-state-text">Aucune alerte</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "",
                width: 40,
                render: (_, record: Alert) => (
                  <span style={{ fontSize: 18 }}>
                    {typeIcon[record.type] ?? "⚠️"}
                  </span>
                ),
              },
              {
                title: "Borne",
                key: "borne",
                render: (_, record: Alert) => (
                  <div>
                    <div style={{ fontWeight: 600, color: "#1a1a2e" }}>
                      {record.charge_point?.nom ?? "—"}
                    </div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>
                      {record.charge_point?.reference ?? "—"}
                    </div>
                  </div>
                ),
              },
              {
                title: "Message",
                dataIndex: "message",
                render: (msg: string, record: Alert) => (
                  <span style={{
                    fontWeight: record.lue ? 400 : 600,
                    color: record.lue ? "#6b7280" : "#1a1a2e",
                  }}>
                    {msg}
                  </span>
                ),
              },
              {
                title: "Transition",
                key: "transition",
                render: (_, record: Alert) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {record.etat_precedent && (
                      <>
                        <span className={`status-badge ${etatConfig[record.etat_precedent]?.className ?? "deconnectee"}`}>
                          {etatConfig[record.etat_precedent]?.label ?? record.etat_precedent}
                        </span>
                        <span style={{ color: "#9ca3af" }}>→</span>
                      </>
                    )}
                    <span className={`status-badge ${etatConfig[record.etat_nouveau]?.className ?? "defaut"}`}>
                      {etatConfig[record.etat_nouveau]?.label ?? record.etat_nouveau}
                    </span>
                  </div>
                ),
              },
              {
                title: "Date",
                dataIndex: "created_at",
                render: (d: string) => (
                  <span style={{ fontSize: 13, color: "#6b7280" }}>
                    {dayjs(d).format("DD/MM/YYYY HH:mm")}
                  </span>
                ),
              },
              {
                title: "Statut",
                key: "statut",
                render: (_, record: Alert) => {
                  if (record.resolue_le) {
                    return (
                      <span className="status-badge disponible">
                        ✅ Résolue
                      </span>
                    );
                  }
                  if (record.lue) {
                    return <span className="status-badge deconnectee">Lue</span>;
                  }
                  return (
                    <span className="status-badge defaut" style={{ animation: "pulse 2s infinite" }}>
                      🔴 Non lue
                    </span>
                  );
                },
              },
              {
                title: "",
                align: "center",
                render: (_, record: Alert) =>
                  !record.lue ? (
                    <Tooltip title="Marquer comme lue">
                      <Button
                        size="small" type="text"
                        loading={markReadMutation.isPending}
                        onClick={() => markReadMutation.mutate(record.id)}
                        style={{
                          color: "#6366f1", fontWeight: 600,
                          borderRadius: 6, background: "#f0f4ff", border: "none",
                        }}
                      >
                        ✓ Lu
                      </Button>
                    </Tooltip>
                  ) : null,
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
