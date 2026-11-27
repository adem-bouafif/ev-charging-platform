import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Space, Popconfirm, message, Tooltip } from "antd";
import ReactECharts from "echarts-for-react";
import apiClient from "../api/client";
import type { ChargePoint } from "../types/chargePoint";
import ChargePointFormModal from "../components/ChargePointFormModal";
import { useAuth } from "../context/AuthContext";

function toSnakeCasePayload(values: Partial<ChargePoint>) {
  return {
    nom: values.nom,
    reference: values.reference,
    numero_serie: values.numeroSerie,
    modele: values.modele,
    fabricant: values.fabricant,
    adresse: values.adresse,
    latitude: values.latitude,
    longitude: values.longitude,
    version_ocpp: values.versionOcpp,
    nombre_connecteurs: values.nombreConnecteurs,
    puissance: values.puissance,
    etat: values.etat,
  };
}

const statusConfig: Record<string, { label: string; className: string; color: string }> = {
  Disponible:  { label: "Disponible",   className: "disponible",  color: "#10b981" },
  Occupee:     { label: "En charge",    className: "occupee",     color: "#3b82f6" },
  HorsService: { label: "Hors service", className: "horsservice", color: "#ef4444" },
  Maintenance: { label: "Maintenance",  className: "maintenance", color: "#f97316" },
  Deconnectee: { label: "Déconnectée",  className: "deconnectee", color: "#9ca3af" },
  Defaut:      { label: "Défaut",       className: "defaut",      color: "#ec4899" },
};

async function fetchChargePoints(): Promise<ChargePoint[]> {
  const { data } = await apiClient.get("/charge-points");
  return data;
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ChargePoint | null>(null);

  const { data: chargePoints, isLoading } = useQuery({
    queryKey: ["charge-points"],
    queryFn: fetchChargePoints,
    refetchInterval: 15000,
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<ChargePoint>) =>
      apiClient.post("/charge-points", toSnakeCasePayload(values)),
    onSuccess: () => {
      message.success("Borne créée avec succès");
      queryClient.invalidateQueries({ queryKey: ["charge-points"] });
      setModalOpen(false);
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const updateMutation = useMutation({
    mutationFn: (values: Partial<ChargePoint>) =>
      apiClient.put(`/charge-points/${editingItem?.id}`, toSnakeCasePayload(values)),
    onSuccess: () => {
      message.success("Borne mise à jour");
      queryClient.invalidateQueries({ queryKey: ["charge-points"] });
      setModalOpen(false);
      setEditingItem(null);
    },
    onError: () => message.error("Erreur lors de la mise à jour"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/charge-points/${id}`),
    onSuccess: () => {
      message.success("Borne supprimée");
      queryClient.invalidateQueries({ queryKey: ["charge-points"] });
    },
    onError: () => message.error("Erreur lors de la suppression"),
  });

  const total       = chargePoints?.length ?? 0;
  const disponibles = chargePoints?.filter((cp) => cp.etat === "Disponible").length ?? 0;
  const occupees    = chargePoints?.filter((cp) => cp.etat === "Occupee").length ?? 0;
  const defauts     = chargePoints?.filter((cp) => cp.etat === "HorsService" || cp.etat === "Defaut").length ?? 0;
  const puissanceTotale = chargePoints?.reduce((s, cp) => s + (cp.puissance ?? 0), 0) ?? 0;

  // ECharts — donut: état des bornes
  const donutOption = useMemo(() => {
    const counts: Record<string, number> = {};
    chargePoints?.forEach((cp) => {
      counts[cp.etat] = (counts[cp.etat] ?? 0) + 1;
    });
    const seriesData = Object.entries(counts).map(([etat, value]) => ({
      name: statusConfig[etat]?.label ?? etat,
      value,
      itemStyle: { color: statusConfig[etat]?.color ?? "#9ca3af" },
    }));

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
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" },
        },
        data: seriesData.length > 0 ? seriesData : [
          { name: "Aucune borne", value: 1, itemStyle: { color: "#e5e7eb" } },
        ],
      }],
    };
  }, [chargePoints]);

  // ECharts — bar: puissance par borne (top 8)
  const barOption = useMemo(() => {
    const sorted = [...(chargePoints ?? [])]
      .filter((cp) => cp.puissance > 0)
      .sort((a, b) => b.puissance - a.puissance)
      .slice(0, 8);

    return {
      tooltip: {
        trigger: "axis",
        formatter: (params: { name: string; value: number }[]) =>
          `${params[0].name}<br/><b>${params[0].value} kW</b>`,
      },
      grid: { left: 16, right: 16, top: 16, bottom: 40, containLabel: true },
      xAxis: {
        type: "category",
        data: sorted.map((cp) => cp.nom),
        axisLabel: { fontSize: 11, color: "#6b7280", rotate: sorted.length > 4 ? 30 : 0 },
        axisLine: { lineStyle: { color: "#e5e7eb" } },
      },
      yAxis: {
        type: "value",
        name: "kW",
        nameTextStyle: { color: "#9ca3af", fontSize: 11 },
        axisLabel: { fontSize: 11, color: "#9ca3af" },
        splitLine: { lineStyle: { color: "#f0f2f5" } },
      },
      series: [{
        type: "bar",
        data: sorted.map((cp) => cp.puissance),
        barMaxWidth: 40,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: "#8b5cf6" },
              { offset: 1, color: "#6366f1" },
            ],
          },
        },
      }],
    };
  }, [chargePoints]);

  function openCreateModal() {
    setEditingItem(null);
    setModalOpen(true);
  }

  function openEditModal(item: ChargePoint) {
    setEditingItem(item);
    setModalOpen(true);
  }

  function handleSubmit(values: Partial<ChargePoint>) {
    if (editingItem) updateMutation.mutate(values);
    else createMutation.mutate(values);
  }

  return (
    <>
      {/* ── Stat cards ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Bornes totales</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{disponibles}</div>
            <div className="stat-label">Disponibles</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🔋</div>
          <div className="stat-info">
            <div className="stat-value">{occupees}</div>
            <div className="stat-label">En charge</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{puissanceTotale > 0 ? `${puissanceTotale} kW` : "—"}</div>
            <div className="stat-label">Puissance totale installée</div>
          </div>
        </div>
      </div>

      {/* ── Charts row ── */}
      {total > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 20, marginBottom: 24 }}>
          {/* Donut — état */}
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">État du réseau</div>
                <div className="content-card-sub">Répartition par statut</div>
              </div>
              {defauts > 0 && (
                <span className="status-badge horsservice">⚠️ {defauts} alerte{defauts > 1 ? "s" : ""}</span>
              )}
            </div>
            <div style={{ padding: "8px 0" }}>
              <ReactECharts option={donutOption} style={{ height: 220 }} />
            </div>
          </div>

          {/* Bar — puissance */}
          <div className="content-card">
            <div className="content-card-header">
              <div>
                <div className="content-card-title">Puissance par borne</div>
                <div className="content-card-sub">Top 8 bornes (kW installés)</div>
              </div>
            </div>
            <div style={{ padding: "8px 0" }}>
              <ReactECharts option={barOption} style={{ height: 220 }} />
            </div>
          </div>
        </div>
      )}

      {/* ── Table card ── */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Liste des bornes</div>
            <div className="content-card-sub">
              {total} borne{total !== 1 ? "s" : ""} · Rafraîchissement auto toutes les 15s
            </div>
          </div>
          {can("charge_points.create") && (
            <button className="btn-primary" onClick={openCreateModal}>
              <span>＋</span> Ajouter une borne
            </button>
          )}
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={chargePoints}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">⚡</div>
                  <div className="empty-state-text">Aucune borne enregistrée</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Borne",
                key: "borne",
                render: (_, record: ChargePoint) => (
                  <div>
                    <div style={{ fontWeight: 600, color: "#1a1a2e" }}>{record.nom}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{record.reference}</div>
                  </div>
                ),
              },
              {
                title: "Modèle / Fabricant",
                key: "modele",
                render: (_, record: ChargePoint) => (
                  <div>
                    <div style={{ fontWeight: 500 }}>{record.modele}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{record.fabricant}</div>
                  </div>
                ),
              },
              {
                title: "Adresse",
                dataIndex: "adresse",
                render: (adresse: string) => (
                  <span style={{ color: "#6b7280" }}>{adresse || "—"}</span>
                ),
              },
              {
                title: "Puissance",
                dataIndex: "puissance",
                sorter: (a: ChargePoint, b: ChargePoint) => (a.puissance ?? 0) - (b.puissance ?? 0),
                render: (p: number) => (
                  <span style={{ fontWeight: 600, color: "#6366f1" }}>
                    {p ? `${p} kW` : "—"}
                  </span>
                ),
              },
              {
                title: "Connecteurs",
                dataIndex: "nombreConnecteurs",
                align: "center",
                render: (n: number) => <span style={{ fontWeight: 600 }}>{n ?? "—"}</span>,
              },
              {
                title: "OCPP",
                dataIndex: "versionOcpp",
                render: (v: string) => (
                  <span style={{
                    background: "#f0f4ff", color: "#4f46e5",
                    padding: "2px 8px", borderRadius: 6,
                    fontSize: 12, fontWeight: 600,
                  }}>
                    {v || "—"}
                  </span>
                ),
              },
              {
                title: "État",
                dataIndex: "etat",
                filters: Object.entries(statusConfig).map(([k, v]) => ({
                  text: v.label, value: k,
                })),
                onFilter: (value, record: ChargePoint) => record.etat === value,
                render: (etat: string) => {
                  const cfg = statusConfig[etat] ?? { label: etat, className: "deconnectee" };
                  return <span className={`status-badge ${cfg.className}`}>{cfg.label}</span>;
                },
              },
              {
                title: "Actions",
                align: "center",
                render: (_, record: ChargePoint) => (
                  <Space>
                    {can("charge_points.update") && (
                      <Tooltip title="Modifier">
                        <Button size="small" type="text"
                          onClick={() => openEditModal(record)}
                          style={{ color: "#6366f1", fontWeight: 600, borderRadius: 6, background: "#f0f4ff", border: "none" }}
                        >
                          ✏️ Modifier
                        </Button>
                      </Tooltip>
                    )}
                    {can("charge_points.delete") && (
                      <Popconfirm
                        title="Supprimer cette borne ?"
                        description="Cette action est irréversible."
                        onConfirm={() => deleteMutation.mutate(record.id)}
                        okText="Supprimer"
                        cancelText="Annuler"
                        okButtonProps={{ danger: true }}
                      >
                        <Button size="small" type="text"
                          style={{ color: "#ef4444", fontWeight: 600, borderRadius: 6, background: "#fef2f2", border: "none" }}
                        >
                          🗑️ Supprimer
                        </Button>
                      </Popconfirm>
                    )}
                  </Space>
                ),
              },
            ]}
          />
        </div>
      </div>

      <ChargePointFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingItem(null); }}
        onSubmit={handleSubmit}
        initialValues={editingItem}
        loading={createMutation.isPending || updateMutation.isPending}
      />
    </>
  );
}
