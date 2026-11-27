import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Select, Button, message, Modal, Form, Input, DatePicker } from "antd";
import type { Dayjs } from "dayjs";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { MaintenanceTask } from "../types/maintenance";

async function fetchMaintenanceTasks(statut?: string): Promise<MaintenanceTask[]> {
  const params = statut ? { statut } : {};
  const { data } = await apiClient.get("/maintenance", { params });
  return data.data ?? data;
}

async function fetchChargePoints(): Promise<Array<{ id: string; nom: string; reference: string }>> {
  const { data } = await apiClient.get("/charge-points");
  return data;
}

export default function Maintenance() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [statutFilter, setStatutFilter] = useState<string | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["maintenance", statutFilter],
    queryFn: () => fetchMaintenanceTasks(statutFilter),
    refetchInterval: 30000,
  });

  const { data: chargePoints = [] } = useQuery({
    queryKey: ["charge-points"],
    queryFn: fetchChargePoints,
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => apiClient.post("/maintenance", values),
    onSuccess: () => {
      message.success("Tâche de maintenance créée");
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
      setOpen(false);
      form.resetFields();
    },
    onError: () => message.error("Erreur lors de la création de la tâche"),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: Record<string, unknown> }) =>
      apiClient.patch(`/maintenance/${id}/resolve`, values),
    onSuccess: () => {
      message.success("Tâche résolue");
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
    onError: () => message.error("Erreur lors de la résolution"),
  });

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      ouvertes: tasks.filter((t) => t.statut === "Ouverte").length,
      enCours: tasks.filter((t) => t.statut === "EnCours").length,
      resolues: tasks.filter((t) => t.statut === "Resolu").length,
    };
  }, [tasks]);

  return (
    <>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon blue">🧰</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tâches total</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏳</div>
          <div className="stat-info">
            <div className="stat-value">{stats.ouvertes}</div>
            <div className="stat-label">Ouvertes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⚙️</div>
          <div className="stat-info">
            <div className="stat-value">{stats.enCours}</div>
            <div className="stat-label">En cours</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.resolues}</div>
            <div className="stat-label">Résolues</div>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Interventions de maintenance</div>
            <div className="content-card-sub">Suivi des anomalies et réparations</div>
          </div>
          {can("maintenance.manage") && (
            <button className="btn-primary" onClick={() => setOpen(true)}>
              <span>＋</span> Nouvelle tâche
            </button>
          )}
        </div>

        <div className="content-card-body">
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "flex-end" }}>
            <Select
              allowClear
              placeholder="Filtrer par statut"
              style={{ width: 200 }}
              onChange={(value) => setStatutFilter(value)}
              options={[
                { value: "Ouverte", label: "Ouverte" },
                { value: "EnCours", label: "En cours" },
                { value: "Resolu", label: "Résolu" },
                { value: "Annulee", label: "Annulée" },
              ]}
            />
          </div>

          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={tasks}
            pagination={false}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">🔧</div>
                  <div className="empty-state-text">Aucune intervention de maintenance</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Borne",
                render: (_, task: MaintenanceTask) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{task.charge_point?.nom ?? "Borne inconnue"}</div>
                    <div style={{ color: "#6b7280", fontSize: 12 }}>{task.charge_point?.reference ?? task.charge_point_id}</div>
                  </div>
                ),
              },
              {
                title: "Titre",
                dataIndex: "titre",
              },
              {
                title: "Priorité",
                dataIndex: "priorite",
                render: (v: string) => <span>{v}</span>,
              },
              {
                title: "Statut",
                dataIndex: "statut",
                render: (v: string) => <span>{v}</span>,
              },
              {
                title: "Description",
                dataIndex: "description",
                render: (v?: string | null) => <span>{v || "—"}</span>,
              },
              {
                title: "Action",
                render: (_, task: MaintenanceTask) => (
                  task.statut !== "Resolu" && can("maintenance.manage") ? (
                    <Button
                      type="primary"
                      onClick={() =>
                        resolveMutation.mutate({
                          id: task.id,
                          values: { statut: "Resolu", description: `Intervention terminée pour ${task.titre}` },
                        })
                      }
                    >
                      Résoudre
                    </Button>
                  ) : (
                    <span style={{ color: "#6b7280" }}>—</span>
                  )
                ),
              },
            ]}
          />
        </div>
      </div>

      <Modal
        open={open}
        title="Nouvelle intervention"
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Créer"
        confirmLoading={createMutation.isPending}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            const payload = {
              ...values,
              date_echeance: (values.date_echeance as Dayjs | undefined)?.toISOString?.() ?? values.date_echeance,
            };
            createMutation.mutate(payload);
          }}
        >
          <Form.Item name="charge_point_id" label="Borne" rules={[{ required: true, message: "Sélectionner une borne" }]}> 
            <Select
              placeholder="Choisir la borne"
              options={chargePoints.map((cp) => ({ value: cp.id, label: `${cp.nom} (${cp.reference})` }))}
            />
          </Form.Item>
          <Form.Item name="titre" label="Titre" rules={[{ required: true, message: "Titre requis" }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="priorite" label="Priorité" initialValue="Moyenne">
            <Select
              options={[
                { value: "Faible", label: "Faible" },
                { value: "Moyenne", label: "Moyenne" },
                { value: "Haute", label: "Haute" },
                { value: "Urgente", label: "Urgente" },
              ]}
            />
          </Form.Item>
          <Form.Item name="statut" label="Statut" initialValue="Ouverte">
            <Select
              options={[
                { value: "Ouverte", label: "Ouverte" },
                { value: "EnCours", label: "En cours" },
              ]}
            />
          </Form.Item>
          <Form.Item name="date_echeance" label="Échéance">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
