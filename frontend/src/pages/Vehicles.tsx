import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, message, Modal, Form, Input, Select, InputNumber } from "antd";
import apiClient from "../api/client";
import type { Vehicle } from "../types/vehicle";

async function fetchVehicles(): Promise<Vehicle[]> {
  const { data } = await apiClient.get("/vehicles");
  return data;
}

export default function Vehicles() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ["vehicles"],
    queryFn: fetchVehicles,
    refetchInterval: 30000,
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => apiClient.post("/vehicles", values),
    onSuccess: () => {
      message.success("Véhicule créé");
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      setOpen(false);
      form.resetFields();
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Record<string, unknown> }) =>
      apiClient.put(`/vehicles/${id}`, values),
    onSuccess: () => {
      message.success("Véhicule mis à jour");
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      setOpen(false);
      setEditingId(null);
      form.resetFields();
    },
    onError: () => message.error("Erreur lors de la mise à jour"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/vehicles/${id}`),
    onSuccess: () => {
      message.success("Véhicule supprimé");
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    },
    onError: () => message.error("Erreur lors de la suppression"),
  });

  const stats = useMemo(() => {
    return {
      total: vehicles.length,
      actifs: vehicles.filter((v) => v.statut === "Actif").length,
      inactifs: vehicles.filter((v) => v.statut === "Inactif").length,
    };
  }, [vehicles]);

  const handleOpen = (vehicle?: Vehicle) => {
    if (vehicle) {
      setEditingId(vehicle.id);
      form.setFieldsValue(vehicle);
    } else {
      setEditingId(null);
      form.resetFields();
    }
    setOpen(true);
  };

  const handleSubmit = (values: Record<string, unknown>) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, values });
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon blue">🚗</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Véhicules total</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.actifs}</div>
            <div className="stat-label">Actifs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">{stats.inactifs}</div>
            <div className="stat-label">Inactifs</div>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Véhicules personnels</div>
            <div className="content-card-sub">Gestion des véhicules pour la recharge</div>
          </div>
          <button className="btn-primary" onClick={() => handleOpen()}>
            <span>＋</span> Nouveau véhicule
          </button>
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={vehicles}
            pagination={false}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">🚗</div>
                  <div className="empty-state-text">Aucun véhicule enregistré</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Marque / Modèle",
                render: (_, v: Vehicle) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{v.marque} {v.modele}</div>
                    <div style={{ color: "#6b7280", fontSize: 12 }}>{v.immatriculation}</div>
                  </div>
                ),
              },
              {
                title: "Connecteur",
                dataIndex: "type_connecteur",
                render: (v: string) => <span>{v}</span>,
              },
              {
                title: "Batterie (kWh)",
                dataIndex: "capacite_batterie",
                render: (v?: number | null) => <span>{v ? `${v}` : "—"}</span>,
              },
              {
                title: "Année",
                dataIndex: "annee",
                render: (v?: string | null) => <span>{v || "—"}</span>,
              },
              {
                title: "Statut",
                dataIndex: "statut",
                render: (v: string) => (
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: 4,
                      backgroundColor: v === "Actif" ? "#dcfce7" : "#fef3c7",
                      color: v === "Actif" ? "#166534" : "#b45309",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {v}
                  </span>
                ),
              },
              {
                title: "Actions",
                render: (_, v: Vehicle) => (
                  <div style={{ display: "flex", gap: 8 }}>
                    <Button size="small" onClick={() => handleOpen(v)}>
                      ✏️
                    </Button>
                    <Button
                      size="small"
                      danger
                      onClick={() => deleteMutation.mutate(v.id)}
                    >
                      🗑️
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      <Modal
        open={open}
        title={editingId ? "Modifier le véhicule" : "Nouveau véhicule"}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText={editingId ? "Mettre à jour" : "Créer"}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item name="marque" label="Marque" rules={[{ required: true, message: "Marque requise" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="modele" label="Modèle" rules={[{ required: true, message: "Modèle requis" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="immatriculation" label="Immatriculation" rules={[{ required: true, message: "Immatriculation requise" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type_connecteur" label="Type de connecteur">
            <Select
              options={[
                { value: "CCS", label: "CCS" },
                { value: "Type2", label: "Type2" },
                { value: "CHAdeMO", label: "CHAdeMO" },
                { value: "AC", label: "AC" },
                { value: "DC", label: "DC" },
              ]}
            />
          </Form.Item>
          <Form.Item name="capacite_batterie" label="Capacité batterie (kWh)">
            <InputNumber min={0} max={999} />
          </Form.Item>
          <Form.Item name="couleur" label="Couleur">
            <Input />
          </Form.Item>
          <Form.Item name="annee" label="Année">
            <Input />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} />
          </Form.Item>
          {editingId && (
            <Form.Item name="statut" label="Statut" initialValue="Actif">
              <Select
                options={[
                  { value: "Actif", label: "Actif" },
                  { value: "Inactif", label: "Inactif" },
                  { value: "Archived", label: "Archivé" },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </>
  );
}
