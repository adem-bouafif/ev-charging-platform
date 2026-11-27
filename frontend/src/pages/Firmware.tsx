import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, Table, Button, message, Modal, Form, Input, Select, Tag, Space, Drawer, Descriptions } from "antd";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { FirmwareUpdate, FirmwareDeployment } from "../types/firmware";

async function fetchFirmwareUpdates(): Promise<FirmwareUpdate[]> {
  const { data } = await apiClient.get("/firmware-updates");
  return data;
}

async function fetchFirmwareDeployments(): Promise<FirmwareDeployment[]> {
  const { data } = await apiClient.get("/firmware-deployments");
  return data;
}

async function fetchChargePoints() {
  const { data } = await apiClient.get("/charge-points");
  return data;
}

const STATUS_COLORS: Record<string, string> = {
  Draft: "default",
  Available: "green",
  Deprecated: "orange",
  Archived: "grey",
  Pending: "blue",
  "In Progress": "processing",
  Completed: "success",
  Failed: "error",
  "Rolled Back": "warning",
};

export default function Firmware() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState("updates");
  const [openUpdate, setOpenUpdate] = useState(false);
  const [openDeploy, setOpenDeploy] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState<FirmwareDeployment | null>(null);
  const [formUpdate] = Form.useForm();
  const [formDeploy] = Form.useForm();

  const { data: updates = [], isLoading: loadingUpdates } = useQuery({
    queryKey: ["firmware-updates"],
    queryFn: fetchFirmwareUpdates,
    refetchInterval: 30000,
  });

  const { data: deployments = [], isLoading: loadingDeployments } = useQuery({
    queryKey: ["firmware-deployments"],
    queryFn: fetchFirmwareDeployments,
    refetchInterval: 20000,
  });

  const { data: chargePoints = [] } = useQuery({
    queryKey: ["charge-points"],
    queryFn: fetchChargePoints,
    enabled: openDeploy,
  });

  const createUpdateMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => apiClient.post("/firmware-updates", values),
    onSuccess: () => {
      message.success("Mise à jour créée");
      queryClient.invalidateQueries({ queryKey: ["firmware-updates"] });
      setOpenUpdate(false);
      formUpdate.resetFields();
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const deployMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => apiClient.post("/firmware-deployments", values),
    onSuccess: () => {
      message.success("Déploiement créé");
      queryClient.invalidateQueries({ queryKey: ["firmware-deployments"] });
      setOpenDeploy(false);
      formDeploy.resetFields();
    },
    onError: () => message.error("Erreur lors du déploiement"),
  });

  const stats = useMemo(() => {
    const deploymentStats = {
      total: deployments.length,
      pending: deployments.filter((d) => d.status === "Pending").length,
      inProgress: deployments.filter((d) => d.status === "In Progress").length,
      completed: deployments.filter((d) => d.status === "Completed").length,
      failed: deployments.filter((d) => d.status === "Failed").length,
    };
    return deploymentStats;
  }, [deployments]);

  return (
    <>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Déploiements</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon grey">⏳</div>
          <div className="stat-info">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">En attente</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⚙️</div>
          <div className="stat-info">
            <div className="stat-value">{stats.inProgress}</div>
            <div className="stat-label">En cours</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Complétés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">❌</div>
          <div className="stat-info">
            <div className="stat-value">{stats.failed}</div>
            <div className="stat-label">Échoués</div>
          </div>
        </div>
      </div>

      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Gestion Firmware</div>
            <div className="content-card-sub">Téléversement, déploiement et historique</div>
          </div>
        </div>

        <div className="content-card-body">
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: "updates",
                label: "Mises à jour",
                children: (
                  <>
                    {can("firmware.manage") && (
                      <Button
                        type="primary"
                        onClick={() => setOpenUpdate(true)}
                        style={{ marginBottom: 16 }}
                      >
                        ＋ Nouvelle version
                      </Button>
                    )}
                    <Table
                      rowKey="id"
                      loading={loadingUpdates}
                      dataSource={updates}
                      pagination={false}
                      columns={[
                        {
                          title: "Version",
                          dataIndex: "version",
                          render: (v: string) => <span style={{ fontWeight: 700 }}>{v}</span>,
                        },
                        {
                          title: "Statut",
                          dataIndex: "status",
                          render: (s: string) => <Tag color={STATUS_COLORS[s]}>{s}</Tag>,
                        },
                        {
                          title: "Taille",
                          dataIndex: "file_size",
                          render: (size?: number | null) => {
                            if (!size) return "—";
                            const mb = (size / 1024 / 1024).toFixed(2);
                            return `${mb} MB`;
                          },
                        },
                        {
                          title: "Publiée",
                          dataIndex: "released_at",
                          render: (v?: string | null) =>
                            v ? new Date(v).toLocaleDateString("fr-FR") : "—",
                        },
                      ]}
                    />
                  </>
                ),
              },
              {
                key: "deployments",
                label: "Déploiements",
                children: (
                  <>
                    {can("firmware.manage") && (
                      <Button
                        type="primary"
                        onClick={() => setOpenDeploy(true)}
                        style={{ marginBottom: 16 }}
                      >
                        ▶️ Déployer
                      </Button>
                    )}
                    <Table
                      rowKey="id"
                      loading={loadingDeployments}
                      dataSource={deployments}
                      pagination={{ pageSize: 50 }}
                      columns={[
                        {
                          title: "Borne",
                          render: (_, d: FirmwareDeployment) => (
                            <div>
                              <div style={{ fontWeight: 700 }}>
                                {d.chargePoint?.nom}
                              </div>
                              <div style={{ color: "#6b7280", fontSize: 12 }}>
                                {d.chargePoint?.reference}
                              </div>
                            </div>
                          ),
                        },
                        {
                          title: "Version",
                          render: (_, d: FirmwareDeployment) => d.firmwareUpdate?.version,
                        },
                        {
                          title: "Statut",
                          dataIndex: "status",
                          render: (s: string) => <Tag color={STATUS_COLORS[s]}>{s}</Tag>,
                        },
                        {
                          title: "Début",
                          dataIndex: "started_at",
                          render: (v?: string | null) =>
                            v ? new Date(v).toLocaleString("fr-FR") : "—",
                        },
                        {
                          title: "Détails",
                          render: (_, d: FirmwareDeployment) => (
                            <Button size="small" onClick={() => setSelectedDeployment(d)}>
                              👁️
                            </Button>
                          ),
                        },
                      ]}
                    />
                  </>
                ),
              },
            ]}
          />
        </div>
      </div>

      <Modal
        open={openUpdate}
        title="Nouvelle mise à jour"
        onCancel={() => setOpenUpdate(false)}
        onOk={() => formUpdate.submit()}
        okText="Créer"
        confirmLoading={createUpdateMutation.isPending}
      >
        <Form
          form={formUpdate}
          layout="vertical"
          onFinish={(values) => createUpdateMutation.mutate(values)}
        >
          <Form.Item
            name="version"
            label="Version"
            rules={[{ required: true, message: "Version requise" }]}
          >
            <Input placeholder="1.0.0" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="release_notes" label="Notes de version">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item
            name="file_path"
            label="Chemin du fichier"
            rules={[{ required: true }]}
          >
            <Input placeholder="/uploads/firmware/1.0.0.bin" />
          </Form.Item>
          <Form.Item name="file_hash" label="Hash du fichier">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={openDeploy}
        title="Déployer une mise à jour"
        onCancel={() => setOpenDeploy(false)}
        onOk={() => formDeploy.submit()}
        okText="Déployer"
        confirmLoading={deployMutation.isPending}
      >
        <Form
          form={formDeploy}
          layout="vertical"
          onFinish={(values) => deployMutation.mutate(values)}
        >
          <Form.Item
            name="charge_point_id"
            label="Borne"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Sélectionner une borne"
              options={chargePoints.map((cp: any) => ({
                value: cp.id,
                label: `${cp.nom} (${cp.reference})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="firmware_update_id"
            label="Version"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Sélectionner une version"
              options={updates.map((u) => ({
                value: u.id,
                label: `${u.version} (${u.status})`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="Détails du déploiement"
        placement="right"
        onClose={() => setSelectedDeployment(null)}
        open={!!selectedDeployment}
        width={600}
      >
        {selectedDeployment && (
          <Space direction="vertical" style={{ width: "100%" }}>
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="Borne">
                {selectedDeployment.chargePoint?.nom}
              </Descriptions.Item>
              <Descriptions.Item label="Version">
                {selectedDeployment.firmwareUpdate?.version}
              </Descriptions.Item>
              <Descriptions.Item label="Statut">
                <Tag color={STATUS_COLORS[selectedDeployment.status]}>
                  {selectedDeployment.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Début">
                {selectedDeployment.started_at
                  ? new Date(selectedDeployment.started_at).toLocaleString("fr-FR")
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Fin">
                {selectedDeployment.completed_at
                  ? new Date(selectedDeployment.completed_at).toLocaleString("fr-FR")
                  : "—"}
              </Descriptions.Item>
              {selectedDeployment.error_message && (
                <Descriptions.Item label="Erreur">
                  <span style={{ color: "red" }}>
                    {selectedDeployment.error_message}
                  </span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Space>
        )}
      </Drawer>
    </>
  );
}
