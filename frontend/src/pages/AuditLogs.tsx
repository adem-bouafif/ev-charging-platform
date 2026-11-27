import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, Select, Button, Drawer, Descriptions, Tag, Space } from "antd";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import type { AuditLog } from "../types/auditLog";

async function fetchAuditLogs(action?: string, modelType?: string): Promise<AuditLog[]> {
  const params: Record<string, string> = {};
  if (action) params.action = action;
  if (modelType) params.model_type = modelType;
  const { data } = await apiClient.get("/audit-logs", { params });
  return data;
}

const ACTION_COLORS: Record<string, string> = {
  create: "green",
  read: "blue",
  update: "orange",
  delete: "red",
  login: "cyan",
  logout: "grey",
};

export default function AuditLogs() {
  const { can } = useAuth();
  const [action, setAction] = useState<string | undefined>();
  const [modelType, setModelType] = useState<string | undefined>();
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["audit-logs", action, modelType],
    queryFn: () => fetchAuditLogs(action, modelType),
    refetchInterval: 60000,
    enabled: can("audit.view"),
  });

  const modelTypes = Array.from(new Set(logs.map((l) => l.model_type).filter(Boolean))) as string[];

  return (
    <>
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Journal d'audit</div>
            <div className="content-card-sub">Traçabilité complète des modifications</div>
          </div>
          {can("audit.export") && (
            <button className="btn-primary" onClick={() => {
              apiClient.get("/audit-logs/export", { 
                params: { action, model_type: modelType },
                responseType: 'blob'
              }).then(({ data }) => {
                const url = window.URL.createObjectURL(new Blob([data]));
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", `audit-logs-${new Date().toISOString()}.json`);
                document.body.appendChild(link);
                link.click();
                link.parentNode?.removeChild(link);
              });
            }}>
              <span>⬇️</span> Exporter
            </button>
          )}
        </div>

        <div className="content-card-body">
          <div style={{ marginBottom: 16, display: "flex", gap: 12 }}>
            <Select
              allowClear
              placeholder="Filtrer par action"
              style={{ width: 200 }}
              onChange={(value) => setAction(value)}
              options={[
                { value: "create", label: "Création" },
                { value: "read", label: "Lecture" },
                { value: "update", label: "Modification" },
                { value: "delete", label: "Suppression" },
                { value: "login", label: "Connexion" },
                { value: "logout", label: "Déconnexion" },
              ]}
            />
            <Select
              allowClear
              placeholder="Filtrer par type"
              style={{ width: 200 }}
              onChange={(value) => setModelType(value)}
              options={modelTypes.map((mt) => ({ value: mt, label: mt }))}
            />
          </div>

          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={logs}
            pagination={{ pageSize: 50 }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">📋</div>
                  <div className="empty-state-text">Aucun journal d'audit</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Date/Heure",
                dataIndex: "created_at",
                render: (v: string) => new Date(v).toLocaleString("fr-FR"),
                width: 180,
              },
              {
                title: "Action",
                dataIndex: "action",
                render: (v: string) => (
                  <Tag color={ACTION_COLORS[v] || "default"}>{v}</Tag>
                ),
                width: 100,
              },
              {
                title: "Utilisateur",
                dataIndex: "user",
                render: (u?: { name: string; email: string } | null) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{u?.name || "Système"}</div>
                    <div style={{ color: "#6b7280", fontSize: 12 }}>{u?.email}</div>
                  </div>
                ),
              },
              {
                title: "Ressource",
                render: (_, log: AuditLog) => (
                  <div>
                    <div>{log.model_type}</div>
                    <div style={{ color: "#6b7280", fontSize: 12 }}>{log.model_id?.slice(0, 12)}...</div>
                  </div>
                ),
              },
              {
                title: "IP",
                dataIndex: "ip_address",
                render: (v?: string | null) => <span>{v || "—"}</span>,
                width: 120,
              },
              {
                title: "Détails",
                render: (_, log: AuditLog) => (
                  <Button size="small" onClick={() => setSelectedLog(log)}>
                    👁️ Voir
                  </Button>
                ),
              },
            ]}
          />
        </div>
      </div>

      <Drawer
        title="Détails du journal"
        placement="right"
        onClose={() => setSelectedLog(null)}
        open={!!selectedLog}
        width={600}
      >
        {selectedLog && (
          <Space direction="vertical" style={{ width: "100%" }} size="large">
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="ID">{selectedLog.id}</Descriptions.Item>
              <Descriptions.Item label="Date">
                {new Date(selectedLog.created_at).toLocaleString("fr-FR")}
              </Descriptions.Item>
              <Descriptions.Item label="Utilisateur">
                {selectedLog.user?.name || "Système"} ({selectedLog.user?.email})
              </Descriptions.Item>
              <Descriptions.Item label="Action">
                <Tag color={ACTION_COLORS[selectedLog.action]}>
                  {selectedLog.action}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ressource">
                {selectedLog.model_type} - {selectedLog.model_id}
              </Descriptions.Item>
              <Descriptions.Item label="IP">{selectedLog.ip_address}</Descriptions.Item>
            </Descriptions>

            {selectedLog.old_values && Object.keys(selectedLog.old_values).length > 0 && (
              <div>
                <h4>Anciennes valeurs</h4>
                <pre style={{
                  backgroundColor: "#f3f4f6",
                  padding: 12,
                  borderRadius: 4,
                  fontSize: 12,
                  overflow: "auto",
                }}>
                  {JSON.stringify(selectedLog.old_values, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.new_values && Object.keys(selectedLog.new_values).length > 0 && (
              <div>
                <h4>Nouvelles valeurs</h4>
                <pre style={{
                  backgroundColor: "#f3f4f6",
                  padding: 12,
                  borderRadius: 4,
                  fontSize: 12,
                  overflow: "auto",
                }}>
                  {JSON.stringify(selectedLog.new_values, null, 2)}
                </pre>
              </div>
            )}
          </Space>
        )}
      </Drawer>
    </>
  );
}
