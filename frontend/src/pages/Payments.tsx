import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Popconfirm, message, Select, Tooltip } from "antd";
import ReactECharts from "echarts-for-react";
import dayjs from "dayjs";
import apiClient from "../api/client";
import type { Payment, PaymentPaginated, PaymentStats } from "../types/payment";
import { useAuth } from "../context/AuthContext";

async function fetchStats(): Promise<PaymentStats> {
  const { data } = await apiClient.get("/payments/stats");
  return data;
}

async function fetchPayments(page: number, statut?: string): Promise<PaymentPaginated> {
  const params: Record<string, string | number> = { page };
  if (statut) params.statut = statut;
  const { data } = await apiClient.get("/payments", { params });
  return data;
}

const statutConfig: Record<string, { label: string; className: string }> = {
  en_attente: { label: "En attente", className: "maintenance" },
  paye:       { label: "Payé",       className: "disponible" },
  annule:     { label: "Annulé",     className: "horsservice" },
};

function formatMontant(montant: number, devise = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency", currency: devise, minimumFractionDigits: 2,
  }).format(montant);
}

export default function Payments() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [page, setPage]         = useState(1);
  const [statutFilter, setStatutFilter] = useState<string | undefined>(undefined);

  const { data: stats } = useQuery({
    queryKey: ["payment-stats"],
    queryFn: fetchStats,
    refetchInterval: 30000,
  });

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ["payments", page, statutFilter],
    queryFn: () => fetchPayments(page, statutFilter),
    refetchInterval: 30000,
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: number) => apiClient.patch(`/payments/${id}/pay`),
    onSuccess: () => {
      message.success("Paiement marqué comme payé");
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-stats"] });
    },
    onError: () => message.error("Erreur"),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => apiClient.patch(`/payments/${id}/cancel`),
    onSuccess: () => {
      message.success("Paiement annulé");
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-stats"] });
    },
    onError: () => message.error("Erreur"),
  });

  // ECharts — donut: répartition par statut
  const donutOption = useMemo(() => ({
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: { orient: "vertical", right: 10, top: "center", textStyle: { fontSize: 12, color: "#6b7280" } },
    series: [{
      type: "pie", radius: ["50%", "75%"], center: ["38%", "50%"],
      label: { show: false },
      data: [
        { name: "En attente", value: stats?.en_attente ?? 0, itemStyle: { color: "#f97316" } },
        { name: "Payés",      value: stats?.payes ?? 0,      itemStyle: { color: "#10b981" } },
      ].filter((d) => d.value > 0),
    }],
  }), [stats]);

  // ECharts — bar: revenus (top 8 paiements payés)
  const barOption = useMemo(() => {
    const paid = (paymentsData?.data ?? [])
      .filter((p) => p.statut === "paye")
      .slice(0, 8);
    return {
      tooltip: { trigger: "axis" },
      grid: { left: 16, right: 16, top: 16, bottom: 40, containLabel: true },
      xAxis: {
        type: "category",
        data: paid.map((p) => p.charge_point?.nom ?? `#${p.id}`),
        axisLabel: { fontSize: 11, color: "#9ca3af", rotate: paid.length > 4 ? 30 : 0 },
        axisLine: { lineStyle: { color: "#e5e7eb" } },
      },
      yAxis: {
        type: "value", name: "€",
        nameTextStyle: { color: "#9ca3af", fontSize: 11 },
        axisLabel: { fontSize: 11, color: "#9ca3af" },
        splitLine: { lineStyle: { color: "#f0f2f5" } },
      },
      series: [{
        type: "bar", data: paid.map((p) => Number(p.montant)),
        barMaxWidth: 44,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: "#10b981" }, { offset: 1, color: "#059669" }] },
        },
      }],
    };
  }, [paymentsData]);

  const hasBarData = (paymentsData?.data ?? []).some((p) => p.statut === "paye");

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-info">
            <div className="stat-value">{formatMontant(stats?.revenu_total ?? 0)}</div>
            <div className="stat-label">Revenus encaissés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏳</div>
          <div className="stat-info">
            <div className="stat-value">{formatMontant(stats?.revenu_attente ?? 0)}</div>
            <div className="stat-label">En attente</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.total ?? "—"}</div>
            <div className="stat-label">Total paiements</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{stats?.energie_totale_kwh ?? "—"} kWh</div>
            <div className="stat-label">Énergie facturée</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      {(stats?.total ?? 0) > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr", gap: 20, marginBottom: 24 }}>
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">Répartition</div>
                <div className="content-card-sub">Par statut de paiement</div>
              </div>
            </div>
            <ReactECharts option={donutOption} style={{ height: 210 }} />
          </div>
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">Revenus par borne</div>
                <div className="content-card-sub">Paiements encaissés (€)</div>
              </div>
            </div>
            {hasBarData
              ? <ReactECharts option={barOption} style={{ height: 210 }} />
              : (
                <div className="empty-state" style={{ height: 210 }}>
                  <div className="empty-state-icon">💰</div>
                  <div className="empty-state-text">Pas encore de paiements encaissés</div>
                </div>
              )
            }
          </div>
        </div>
      )}

      {/* Table */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Historique des paiements</div>
            <div className="content-card-sub">
              {paymentsData?.total ?? 0} paiement{(paymentsData?.total ?? 0) !== 1 ? "s" : ""}
            </div>
          </div>
          <Select
            allowClear
            placeholder="Filtrer par statut"
            style={{ width: 180 }}
            onChange={(v) => { setStatutFilter(v); setPage(1); }}
            options={[
              { value: "en_attente", label: "En attente" },
              { value: "paye",       label: "Payé" },
              { value: "annule",     label: "Annulé" },
            ]}
          />
        </div>
        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={paymentsData?.data}
            pagination={{
              current: page, pageSize: 20,
              total: paymentsData?.total,
              onChange: setPage, showSizeChanger: false,
            }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">💰</div>
                  <div className="empty-state-text">Aucun paiement enregistré</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Borne",
                key: "borne",
                render: (_, p: Payment) => (
                  <div>
                    <div style={{ fontWeight: 600, color: "#1a1a2e" }}>{p.charge_point?.nom ?? "—"}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{p.charge_point?.reference ?? "—"}</div>
                  </div>
                ),
              },
              {
                title: "Badge RFID",
                dataIndex: "id_tag",
                render: (tag: string | null) => (
                  <span style={{ fontFamily: "monospace", fontSize: 12, background: "#f3f4f6", padding: "2px 8px", borderRadius: 6 }}>
                    {tag ?? "—"}
                  </span>
                ),
              },
              {
                title: "Tarif",
                key: "tarif",
                render: (_, p: Payment) => (
                  <span style={{ fontSize: 13, color: p.tariff ? "#6366f1" : "#9ca3af" }}>
                    {p.tariff ? `${p.tariff.nom}` : "Aucun tarif"}
                  </span>
                ),
              },
              {
                title: "Énergie",
                dataIndex: "energie_kwh",
                render: (v: number) => (
                  <span style={{ fontWeight: 600, color: "#10b981" }}>{Number(v).toFixed(3)} kWh</span>
                ),
              },
              {
                title: "Durée",
                dataIndex: "duree_minutes",
                render: (m: number) => {
                  if (!m) return <span style={{ color: "#9ca3af" }}>—</span>;
                  const h = Math.floor(m / 60), min = m % 60;
                  return <span>{h > 0 ? `${h}h ` : ""}{min}min</span>;
                },
              },
              {
                title: "Montant",
                dataIndex: "montant",
                sorter: (a: Payment, b: Payment) => Number(a.montant) - Number(b.montant),
                render: (m: number, p: Payment) => (
                  <span style={{ fontWeight: 700, fontSize: 15, color: Number(m) > 0 ? "#1a1a2e" : "#9ca3af" }}>
                    {formatMontant(Number(m), p.devise)}
                  </span>
                ),
              },
              {
                title: "Date",
                dataIndex: "created_at",
                render: (d: string) => (
                  <span style={{ fontSize: 13, color: "#6b7280" }}>{dayjs(d).format("DD/MM/YYYY HH:mm")}</span>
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
              {
                title: "Actions",
                align: "center",
                render: (_, p: Payment) => (
                  <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                    {p.statut === "en_attente" && can("payments.manage") && (
                      <Tooltip title="Marquer comme payé">
                        <Button size="small" type="text"
                          loading={markPaidMutation.isPending}
                          onClick={() => markPaidMutation.mutate(p.id)}
                          style={{ color: "#10b981", fontWeight: 600, borderRadius: 6, background: "#d1fae5", border: "none" }}
                        >
                          ✓ Payé
                        </Button>
                      </Tooltip>
                    )}
                    {p.statut === "en_attente" && can("payments.manage") && (
                      <Popconfirm
                        title="Annuler ce paiement ?"
                        onConfirm={() => cancelMutation.mutate(p.id)}
                        okText="Annuler" cancelText="Non"
                        okButtonProps={{ danger: true }}
                      >
                        <Button size="small" type="text"
                          style={{ color: "#ef4444", fontWeight: 600, borderRadius: 6, background: "#fef2f2", border: "none" }}
                        >
                          ✕ Annuler
                        </Button>
                      </Popconfirm>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
