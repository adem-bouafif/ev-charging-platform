import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, Select, Tooltip } from "antd";
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";
import apiClient from "../api/client";
import type { ChargingSession, SessionPaginated, SessionStats } from "../types/session";

async function fetchStats(): Promise<SessionStats> {
  const { data } = await apiClient.get("/sessions/stats");
  return data;
}

async function fetchSessions(page: number, statut?: string): Promise<SessionPaginated> {
  const params: Record<string, string | number> = { page };
  if (statut) params.statut = statut;
  const { data } = await apiClient.get("/sessions", { params });
  return data;
}

// Fetch all sessions (no pagination) for charts — capped at first page (20)
async function fetchSessionsAll(): Promise<SessionPaginated> {
  const { data } = await apiClient.get("/sessions", { params: { page: 1 } });
  return data;
}

const statutConfig: Record<string, { label: string; className: string }> = {
  en_cours: { label: "En cours",  className: "occupee" },
  terminee: { label: "Terminée",  className: "disponible" },
  erreur:   { label: "Erreur",    className: "defaut" },
};

function formatDuration(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return dayjs(iso).format("DD/MM/YYYY HH:mm");
}

export default function Sessions() {
  const [page, setPage] = useState(1);
  const [statutFilter, setStatutFilter] = useState<string | undefined>(undefined);

  const { data: stats } = useQuery({
    queryKey: ["sessions-stats"],
    queryFn: fetchStats,
    refetchInterval: 30000,
  });

  const { data: sessionsData, isLoading } = useQuery({
    queryKey: ["sessions", page, statutFilter],
    queryFn: () => fetchSessions(page, statutFilter),
    refetchInterval: 30000,
  });

  const { data: allSessions } = useQuery({
    queryKey: ["sessions-all"],
    queryFn: fetchSessionsAll,
    refetchInterval: 60000,
  });

  // ECharts — bar: énergie par session (terminées seulement, top 10)
  const energyBarOption = useMemo(() => {
    const finished = (allSessions?.data ?? [])
      .filter((s) => s.statut === "terminee" && s.energie_kwh !== null)
      .sort((a, b) => (b.energie_kwh ?? 0) - (a.energie_kwh ?? 0))
      .slice(0, 10);

    return {
      tooltip: {
        trigger: "axis",
        formatter: (params: { name: string; value: number }[]) =>
          `Session #${params[0].name}<br/><b>${params[0].value} kWh</b>`,
      },
      grid: { left: 16, right: 16, top: 16, bottom: 40, containLabel: true },
      xAxis: {
        type: "category",
        data: finished.map((s) => String(s.transaction_id)),
        axisLabel: { fontSize: 10, color: "#9ca3af", rotate: finished.length > 5 ? 30 : 0 },
        axisLine: { lineStyle: { color: "#e5e7eb" } },
      },
      yAxis: {
        type: "value",
        name: "kWh",
        nameTextStyle: { color: "#9ca3af", fontSize: 11 },
        axisLabel: { fontSize: 11, color: "#9ca3af" },
        splitLine: { lineStyle: { color: "#f0f2f5" } },
      },
      series: [{
        type: "bar",
        data: finished.map((s) => s.energie_kwh),
        barMaxWidth: 44,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "#10b981" },
              { offset: 1, color: "#059669" },
            ],
          },
        },
      }],
    };
  }, [allSessions]);

  // ECharts — donut: répartition par statut
  const donutOption = useMemo(() => {
    const colors: Record<string, string> = {
      en_cours: "#3b82f6",
      terminee: "#10b981",
      erreur:   "#ef4444",
    };
    const data = [
      { name: "En cours",  value: stats?.en_cours ?? 0,   itemStyle: { color: colors.en_cours } },
      { name: "Terminées", value: stats?.terminees ?? 0,  itemStyle: { color: colors.terminee } },
    ].filter((d) => d.value > 0);

    return {
      tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
      legend: {
        orient: "vertical",
        right: 10,
        top: "center",
        textStyle: { fontSize: 12, color: "#6b7280" },
      },
      series: [{
        type: "pie",
        radius: ["50%", "75%"],
        center: ["38%", "50%"],
        label: { show: false },
        data: data.length > 0 ? data : [
          { name: "Aucune session", value: 1, itemStyle: { color: "#e5e7eb" } },
        ],
      }],
    };
  }, [stats]);

  const hasChartData = (allSessions?.data ?? []).some(
    (s) => s.statut === "terminee" && s.energie_kwh !== null
  );

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">📊</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.total_sessions ?? "—"}</div>
            <div className="stat-label">Sessions totales</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🔋</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.en_cours ?? "—"}</div>
            <div className="stat-label">En cours</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.terminees ?? "—"}</div>
            <div className="stat-label">Terminées</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚡</div>
          <div className="stat-info">
            <div className="stat-value">
              {stats?.energie_totale_kwh !== undefined ? `${stats.energie_totale_kwh} kWh` : "—"}
            </div>
            <div className="stat-label">Énergie totale délivrée</div>
          </div>
        </div>
      </div>

      {/* Charts row — only shown when there's data */}
      {(stats?.total_sessions ?? 0) > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr", gap: 20, marginBottom: 24 }}>
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">Répartition des sessions</div>
                <div className="content-card-sub">Par statut</div>
              </div>
            </div>
            <div style={{ padding: "8px 0" }}>
              <ReactECharts option={donutOption} style={{ height: 210 }} />
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">Énergie par session</div>
                <div className="content-card-sub">Top 10 sessions terminées (kWh)</div>
              </div>
            </div>
            <div style={{ padding: "8px 0" }}>
              {hasChartData ? (
                <ReactECharts option={energyBarOption} style={{ height: 210 }} />
              ) : (
                <div className="empty-state" style={{ height: 210 }}>
                  <div className="empty-state-icon">📊</div>
                  <div className="empty-state-text">Pas encore de sessions terminées</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Table card */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Historique des sessions</div>
            <div className="content-card-sub">
              {sessionsData?.total ?? 0} session{(sessionsData?.total ?? 0) !== 1 ? "s" : ""} · Rafraîchissement auto toutes les 30s
            </div>
          </div>
          <Select
            allowClear
            placeholder="Filtrer par statut"
            style={{ width: 180 }}
            onChange={(v) => { setStatutFilter(v); setPage(1); }}
            options={[
              { value: "en_cours", label: "En cours" },
              { value: "terminee", label: "Terminée" },
              { value: "erreur",   label: "Erreur" },
            ]}
          />
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={sessionsData?.data}
            pagination={{
              current: page,
              pageSize: 20,
              total: sessionsData?.total,
              onChange: setPage,
              showSizeChanger: false,
            }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">📊</div>
                  <div className="empty-state-text">Aucune session enregistrée</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "#",
                dataIndex: "transaction_id",
                render: (id: number) => (
                  <span style={{ fontFamily: "monospace", color: "#6366f1", fontWeight: 600 }}>
                    #{id}
                  </span>
                ),
              },
              {
                title: "Borne",
                key: "borne",
                render: (_, record: ChargingSession) => (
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
                title: "Badge RFID",
                dataIndex: "id_tag",
                render: (tag: string | null) => (
                  <span style={{
                    fontFamily: "monospace", fontSize: 12,
                    background: "#f3f4f6", padding: "2px 8px",
                    borderRadius: 6, color: "#374151",
                  }}>
                    {tag ?? "—"}
                  </span>
                ),
              },
              {
                title: "Début",
                dataIndex: "debut_charge",
                render: (d: string) => (
                  <span style={{ fontSize: 13, color: "#6b7280" }}>{formatDateTime(d)}</span>
                ),
              },
              {
                title: "Fin",
                dataIndex: "fin_charge",
                render: (d: string | null) => (
                  <span style={{ fontSize: 13, color: "#6b7280" }}>{formatDateTime(d)}</span>
                ),
              },
              {
                title: "Durée",
                dataIndex: "duree_minutes",
                render: (m: number | null) => (
                  <span style={{ fontWeight: 600 }}>{formatDuration(m)}</span>
                ),
              },
              {
                title: "Énergie",
                dataIndex: "energie_kwh",
                sorter: (a: ChargingSession, b: ChargingSession) =>
                  (a.energie_kwh ?? 0) - (b.energie_kwh ?? 0),
                render: (kwh: number | null) => (
                  <Tooltip title="Énergie consommée">
                    <span style={{ fontWeight: 700, color: "#10b981" }}>
                      {kwh !== null ? `${kwh} kWh` : "—"}
                    </span>
                  </Tooltip>
                ),
              },
              {
                title: "Statut",
                dataIndex: "statut",
                render: (s: string) => {
                  const cfg = statutConfig[s] ?? { label: s, className: "deconnectee" };
                  return <span className={`status-badge ${cfg.className}`}>{cfg.label}</span>;
                },
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
