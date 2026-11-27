import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table, Button, Space, Popconfirm, message,
  Modal, Form, Input, InputNumber, Switch, Tooltip,
} from "antd";
import apiClient from "../api/client";
import type { Tariff } from "../types/tariff";
import type { ChargePoint } from "../types/chargePoint";
import { useAuth } from "../context/AuthContext";

async function fetchTariffs(): Promise<Tariff[]> {
  const { data } = await apiClient.get("/tariffs");
  return data;
}

async function fetchChargePoints(): Promise<ChargePoint[]> {
  const { data } = await apiClient.get("/charge-points");
  return data;
}

export default function Tariffs() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [modalOpen, setModalOpen]       = useState(false);
  const [assignOpen, setAssignOpen]     = useState(false);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [selectedTariff, setSelectedTariff] = useState<Tariff | null>(null);
  const [form] = Form.useForm();

  const { data: tariffs, isLoading } = useQuery({
    queryKey: ["tariffs"],
    queryFn: fetchTariffs,
  });

  const { data: chargePoints } = useQuery({
    queryKey: ["charge-points"],
    queryFn: fetchChargePoints,
    enabled: assignOpen,
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<Tariff>) => apiClient.post("/tariffs", values),
    onSuccess: () => {
      message.success("Tarif créé");
      queryClient.invalidateQueries({ queryKey: ["tariffs"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const updateMutation = useMutation({
    mutationFn: (values: Partial<Tariff>) =>
      apiClient.put(`/tariffs/${editingTariff?.id}`, values),
    onSuccess: () => {
      message.success("Tarif mis à jour");
      queryClient.invalidateQueries({ queryKey: ["tariffs"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la mise à jour"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/tariffs/${id}`),
    onSuccess: () => {
      message.success("Tarif supprimé");
      queryClient.invalidateQueries({ queryKey: ["tariffs"] });
    },
    onError: () => message.error("Erreur lors de la suppression"),
  });

  const assignMutation = useMutation({
    mutationFn: ({ cpId, tariffId }: { cpId: string; tariffId: number | null }) =>
      apiClient.patch(`/charge-points/${cpId}/tariff`, { tariff_id: tariffId }),
    onSuccess: () => {
      message.success("Tarif assigné");
      queryClient.invalidateQueries({ queryKey: ["charge-points"] });
      queryClient.invalidateQueries({ queryKey: ["tariffs"] });
    },
    onError: () => message.error("Erreur lors de l'assignation"),
  });

  function openCreateModal() {
    setEditingTariff(null);
    form.resetFields();
    form.setFieldsValue({ actif: true, devise: "EUR", prix_minute: 0, frais_demarrage: 0 });
    setModalOpen(true);
  }

  function openEditModal(tariff: Tariff) {
    setEditingTariff(tariff);
    form.setFieldsValue(tariff);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingTariff(null);
    form.resetFields();
  }

  function handleSubmit(values: Partial<Tariff>) {
    if (editingTariff) updateMutation.mutate(values);
    else createMutation.mutate(values);
  }

  const total  = tariffs?.length ?? 0;
  const actifs = tariffs?.filter((t) => t.actif).length ?? 0;
  const bornesAssignees = tariffs?.reduce((s, t) => s + (t.charge_points_count ?? 0), 0) ?? 0;

  return (
    <>
      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon purple">💶</div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Tarifs créés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{actifs}</div>
            <div className="stat-label">Tarifs actifs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{bornesAssignees}</div>
            <div className="stat-label">Bornes avec tarif</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">📋</div>
          <div className="stat-info">
            <div className="stat-value">
              {tariffs && tariffs.length > 0
                ? `${Math.min(...tariffs.map((t) => Number(t.prix_kwh)))} €`
                : "—"}
            </div>
            <div className="stat-label">Prix min / kWh</div>
          </div>
        </div>
      </div>

      {/* Tariff table */}
      <div className="content-card" style={{ marginBottom: 24 }}>
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Grilles tarifaires</div>
            <div className="content-card-sub">
              {total} tarif{total !== 1 ? "s" : ""} configuré{total !== 1 ? "s" : ""}
            </div>
          </div>
          {can("tariffs.manage") && (
            <button className="btn-primary" onClick={openCreateModal}>
              <span>＋</span> Nouveau tarif
            </button>
          )}
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={tariffs}
            pagination={false}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">💶</div>
                  <div className="empty-state-text">Aucun tarif configuré</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Nom",
                key: "nom",
                render: (_, t: Tariff) => (
                  <div>
                    <div style={{ fontWeight: 600, color: "#1a1a2e" }}>{t.nom}</div>
                    {t.description && (
                      <div style={{ fontSize: 12, color: "#9ca3af" }}>{t.description}</div>
                    )}
                  </div>
                ),
              },
              {
                title: "Prix / kWh",
                dataIndex: "prix_kwh",
                render: (v: number) => (
                  <span style={{ fontWeight: 700, color: "#6366f1", fontSize: 15 }}>
                    {Number(v).toFixed(4)} €
                  </span>
                ),
              },
              {
                title: "Prix / min",
                dataIndex: "prix_minute",
                render: (v: number) => (
                  <span style={{ color: Number(v) > 0 ? "#374151" : "#9ca3af" }}>
                    {Number(v) > 0 ? `${Number(v).toFixed(4)} €` : "—"}
                  </span>
                ),
              },
              {
                title: "Frais démarrage",
                dataIndex: "frais_demarrage",
                render: (v: number) => (
                  <span style={{ color: Number(v) > 0 ? "#374151" : "#9ca3af" }}>
                    {Number(v) > 0 ? `${Number(v).toFixed(2)} €` : "—"}
                  </span>
                ),
              },
              {
                title: "Bornes",
                dataIndex: "charge_points_count",
                align: "center",
                render: (n: number) => (
                  <span style={{
                    background: n > 0 ? "#f0f4ff" : "#f3f4f6",
                    color: n > 0 ? "#6366f1" : "#9ca3af",
                    padding: "2px 10px", borderRadius: 20,
                    fontWeight: 600, fontSize: 12,
                  }}>
                    {n ?? 0} borne{(n ?? 0) !== 1 ? "s" : ""}
                  </span>
                ),
              },
              {
                title: "Actif",
                dataIndex: "actif",
                align: "center",
                render: (actif: boolean) => (
                  <span className={`status-badge ${actif ? "disponible" : "deconnectee"}`}>
                    {actif ? "Actif" : "Inactif"}
                  </span>
                ),
              },
              {
                title: "Actions",
                align: "center",
                render: (_, t: Tariff) => (
                  <Space>
                    {can("tariffs.manage") && (
                      <Tooltip title="Assigner à des bornes">
                        <Button size="small" type="text"
                          onClick={() => { setSelectedTariff(t); setAssignOpen(true); }}
                          style={{ color: "#10b981", fontWeight: 600, borderRadius: 6, background: "#d1fae5", border: "none" }}
                        >
                          ⚡ Assigner
                        </Button>
                      </Tooltip>
                    )}
                    {can("tariffs.manage") && (
                      <Button size="small" type="text"
                        onClick={() => openEditModal(t)}
                        style={{ color: "#6366f1", fontWeight: 600, borderRadius: 6, background: "#f0f4ff", border: "none" }}
                      >
                        ✏️ Modifier
                      </Button>
                    )}
                    {can("tariffs.manage") && (
                      <Popconfirm
                        title="Supprimer ce tarif ?"
                        description="Les bornes associées seront désassignées."
                        onConfirm={() => deleteMutation.mutate(t.id)}
                        okText="Supprimer" cancelText="Annuler"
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

      {/* Charge points tariff overview */}
      {chargePoints && (
        <div className="content-card">
          <div className="content-card-header">
            <div>
              <div className="content-card-title">Tarifs par borne</div>
              <div className="content-card-sub">Vue d'ensemble de l'assignation des tarifs</div>
            </div>
          </div>
          <div style={{ padding: "12px 24px 20px", display: "flex", flexWrap: "wrap", gap: 12 }}>
            {chargePoints.map((cp) => {
              const t = tariffs?.find((t) => t.id === (cp as ChargePoint & { tariff_id?: number }).tariff_id);
              return (
                <div key={cp.id} style={{
                  background: "#fafbfc", border: "1px solid #e8ecf0",
                  borderRadius: 12, padding: "12px 16px", minWidth: 200,
                }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: "#1a1a2e" }}>{cp.nom}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>{cp.reference}</div>
                  {t ? (
                    <div style={{
                      background: "#f0f4ff", color: "#6366f1",
                      padding: "3px 10px", borderRadius: 8,
                      fontSize: 12, fontWeight: 600, display: "inline-block",
                    }}>
                      💶 {t.nom} — {Number(t.prix_kwh).toFixed(4)} €/kWh
                    </div>
                  ) : (
                    <div style={{ color: "#9ca3af", fontSize: 12 }}>Aucun tarif assigné</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        title={editingTariff ? "Modifier le tarif" : "Nouveau tarif"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText={editingTariff ? "Enregistrer" : "Créer"}
        cancelText="Annuler"
        okButtonProps={{
          style: { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 8, fontWeight: 600 },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
          <Form.Item name="nom" label="Nom du tarif" rules={[{ required: true }]}>
            <Input placeholder="Ex: Tarif standard, Tarif nuit, Tarif rapide..." />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} placeholder="Description optionnelle" />
          </Form.Item>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Form.Item name="prix_kwh" label="Prix / kWh (€)" rules={[{ required: true }]}>
              <InputNumber min={0} step={0.01} style={{ width: "100%" }} placeholder="0.25" />
            </Form.Item>
            <Form.Item name="prix_minute" label="Prix / minute (€)">
              <InputNumber min={0} step={0.001} style={{ width: "100%" }} placeholder="0 = désactivé" />
            </Form.Item>
            <Form.Item name="frais_demarrage" label="Frais de démarrage (€)">
              <InputNumber min={0} step={0.01} style={{ width: "100%" }} placeholder="0 = aucun" />
            </Form.Item>
            <Form.Item name="devise" label="Devise">
              <Input placeholder="EUR" maxLength={3} />
            </Form.Item>
          </div>
          <Form.Item name="actif" label="Tarif actif" valuePropName="checked">
            <Switch style={{ background: "#6366f1" }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Assign modal */}
      <Modal
        title={`Assigner "${selectedTariff?.nom}" à des bornes`}
        open={assignOpen}
        onCancel={() => setAssignOpen(false)}
        footer={null}
        width={560}
      >
        <div style={{ marginBottom: 12, color: "#6b7280", fontSize: 13 }}>
          Cliquez sur une borne pour lui assigner ou retirer ce tarif.
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {chargePoints?.map((cp) => {
            const cpWithTariff = cp as ChargePoint & { tariff_id?: number };
            const hasThisTariff = cpWithTariff.tariff_id === selectedTariff?.id;
            return (
              <div key={cp.id} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: hasThisTariff ? "#f0f4ff" : "#fafbfc",
                border: `1px solid ${hasThisTariff ? "#c7d2fe" : "#e8ecf0"}`,
                borderRadius: 10, padding: "10px 14px",
              }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{cp.nom}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af" }}>{cp.reference}</div>
                </div>
                <Button
                  size="small"
                  loading={assignMutation.isPending}
                  onClick={() => assignMutation.mutate({
                    cpId: cp.id,
                    tariffId: hasThisTariff ? null : (selectedTariff?.id ?? null),
                  })}
                  style={hasThisTariff
                    ? { color: "#ef4444", background: "#fef2f2", border: "none", borderRadius: 6, fontWeight: 600 }
                    : { color: "#6366f1", background: "#f0f4ff", border: "none", borderRadius: 6, fontWeight: 600 }
                  }
                >
                  {hasThisTariff ? "✕ Retirer" : "⚡ Assigner"}
                </Button>
              </div>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
