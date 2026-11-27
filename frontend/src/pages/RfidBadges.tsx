import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table, Button, Space, Popconfirm, message,
  Modal, Form, Input, Switch, DatePicker, Select, Tooltip,
} from "antd";
import dayjs from "dayjs";
import apiClient from "../api/client";
import type { RfidBadge } from "../types/rfidBadge";
import type { AppUser } from "../types/user";
import { useAuth } from "../context/AuthContext";

async function fetchBadges(): Promise<RfidBadge[]> {
  const { data } = await apiClient.get("/rfid-badges");
  return data;
}

async function fetchUsers(): Promise<AppUser[]> {
  const { data } = await apiClient.get("/users");
  return data;
}

function badgeStatus(badge: RfidBadge): { label: string; className: string } {
  if (!badge.actif) return { label: "Désactivé", className: "horsservice" };
  if (badge.expire_le && new Date(badge.expire_le) < new Date())
    return { label: "Expiré", className: "defaut" };
  return { label: "Actif", className: "disponible" };
}

export default function RfidBadges() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [modalOpen, setModalOpen]     = useState(false);
  const [editingBadge, setEditingBadge] = useState<RfidBadge | null>(null);
  const [form] = Form.useForm();

  const { data: badges, isLoading } = useQuery({
    queryKey: ["rfid-badges"],
    queryFn: fetchBadges,
  });

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
    enabled: can("users.view"),
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<RfidBadge>) =>
      apiClient.post("/rfid-badges", {
        ...values,
        expire_le: values.expire_le
          ? dayjs(values.expire_le).format("YYYY-MM-DD")
          : null,
      }),
    onSuccess: () => {
      message.success("Badge créé");
      queryClient.invalidateQueries({ queryKey: ["rfid-badges"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const updateMutation = useMutation({
    mutationFn: (values: Partial<RfidBadge>) =>
      apiClient.put(`/rfid-badges/${editingBadge?.id}`, {
        ...values,
        expire_le: values.expire_le
          ? dayjs(values.expire_le).format("YYYY-MM-DD")
          : null,
      }),
    onSuccess: () => {
      message.success("Badge mis à jour");
      queryClient.invalidateQueries({ queryKey: ["rfid-badges"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la mise à jour"),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => apiClient.patch(`/rfid-badges/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rfid-badges"] });
    },
    onError: () => message.error("Erreur lors du changement d'état"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/rfid-badges/${id}`),
    onSuccess: () => {
      message.success("Badge supprimé");
      queryClient.invalidateQueries({ queryKey: ["rfid-badges"] });
    },
    onError: () => message.error("Erreur lors de la suppression"),
  });

  function openCreateModal() {
    setEditingBadge(null);
    form.resetFields();
    form.setFieldsValue({ actif: true });
    setModalOpen(true);
  }

  function openEditModal(badge: RfidBadge) {
    setEditingBadge(badge);
    form.setFieldsValue({
      code:      badge.code,
      libelle:   badge.libelle,
      user_id:   badge.user_id,
      actif:     badge.actif,
      expire_le: badge.expire_le ? dayjs(badge.expire_le) : null,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingBadge(null);
    form.resetFields();
  }

  function handleSubmit(values: Partial<RfidBadge>) {
    if (editingBadge) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  }

  const total   = badges?.length ?? 0;
  const actifs  = badges?.filter((b) => b.actif && (!b.expire_le || new Date(b.expire_le) > new Date())).length ?? 0;
  const expires = badges?.filter((b) => b.expire_le && new Date(b.expire_le) < new Date()).length ?? 0;

  return (
    <>
      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon purple">🏷️</div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Badges totaux</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{actifs}</div>
            <div className="stat-label">Badges actifs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏰</div>
          <div className="stat-info">
            <div className="stat-value">{expires}</div>
            <div className="stat-label">Expirés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">🚫</div>
          <div className="stat-info">
            <div className="stat-value">{total - actifs - expires}</div>
            <div className="stat-label">Désactivés</div>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Badges RFID</div>
            <div className="content-card-sub">
              {total} badge{total !== 1 ? "s" : ""} enregistré{total !== 1 ? "s" : ""}
            </div>
          </div>
          {can("rfid.create") && (
            <button className="btn-primary" onClick={openCreateModal}>
              <span>＋</span> Ajouter un badge
            </button>
          )}
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={badges}
            pagination={{ pageSize: 15, showSizeChanger: false }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">🏷️</div>
                  <div className="empty-state-text">Aucun badge RFID enregistré</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Code RFID",
                dataIndex: "code",
                render: (code: string) => (
                  <span style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    fontSize: 13,
                    background: "#f0f4ff",
                    color: "#4f46e5",
                    padding: "3px 10px",
                    borderRadius: 6,
                  }}>
                    {code}
                  </span>
                ),
              },
              {
                title: "Libellé",
                dataIndex: "libelle",
                render: (l: string | null) => (
                  <span style={{ color: l ? "#1a1a2e" : "#9ca3af" }}>{l ?? "—"}</span>
                ),
              },
              {
                title: "Titulaire",
                key: "user",
                render: (_, record: RfidBadge) =>
                  record.user ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%",
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "white", fontSize: 11, fontWeight: 700, flexShrink: 0,
                      }}>
                        {record.user.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{record.user.name}</div>
                        <div style={{ fontSize: 11, color: "#9ca3af" }}>{record.user.email}</div>
                      </div>
                    </div>
                  ) : (
                    <span style={{ color: "#9ca3af", fontSize: 13 }}>Non assigné</span>
                  ),
              },
              {
                title: "Expiration",
                dataIndex: "expire_le",
                render: (d: string | null) => {
                  if (!d) return <span style={{ color: "#9ca3af" }}>Aucune</span>;
                  const expired = new Date(d) < new Date();
                  return (
                    <span style={{ color: expired ? "#ef4444" : "#6b7280", fontWeight: expired ? 600 : 400 }}>
                      {new Date(d).toLocaleDateString("fr-FR")}
                      {expired && " ⚠️"}
                    </span>
                  );
                },
              },
              {
                title: "Statut",
                key: "statut",
                render: (_, record: RfidBadge) => {
                  const st = badgeStatus(record);
                  return <span className={`status-badge ${st.className}`}>{st.label}</span>;
                },
              },
              {
                title: "Actif",
                key: "toggle",
                align: "center",
                render: (_, record: RfidBadge) => (
                  <Tooltip title={record.actif ? "Désactiver" : "Activer"}>
                    <Switch
                      checked={record.actif}
                      size="small"
                      loading={toggleMutation.isPending}
                      disabled={!can("rfid.update")}
                      onChange={() => toggleMutation.mutate(record.id)}
                      style={record.actif ? { background: "#6366f1" } : {}}
                    />
                  </Tooltip>
                ),
              },
              {
                title: "Actions",
                align: "center",
                render: (_, record: RfidBadge) => (
                  <Space>
                    {can("rfid.update") && (
                      <Button
                        size="small" type="text"
                        onClick={() => openEditModal(record)}
                        style={{ color: "#6366f1", fontWeight: 600, borderRadius: 6, background: "#f0f4ff", border: "none" }}
                      >
                        ✏️ Modifier
                      </Button>
                    )}
                    {can("rfid.delete") && (
                      <Popconfirm
                        title="Supprimer ce badge ?"
                        description="Cette action est irréversible."
                        onConfirm={() => deleteMutation.mutate(record.id)}
                        okText="Supprimer"
                        cancelText="Annuler"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          size="small" type="text"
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

      {/* Modal */}
      <Modal
        title={editingBadge ? "Modifier le badge" : "Ajouter un badge RFID"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText={editingBadge ? "Enregistrer" : "Créer"}
        cancelText="Annuler"
        okButtonProps={{
          style: {
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none", borderRadius: 8, fontWeight: 600,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
          <Form.Item
            name="code"
            label="Code RFID"
            rules={[{ required: true, message: "Code requis" }]}
          >
            <Input
              placeholder="Ex: BADGE-001 ou UID hex"
              style={{ fontFamily: "monospace" }}
            />
          </Form.Item>
          <Form.Item name="libelle" label="Libellé (description)">
            <Input placeholder="Ex: Badge Jean Dupont" />
          </Form.Item>
          {can("users.view") && (
            <Form.Item name="user_id" label="Assigner à un utilisateur">
              <Select
                allowClear
                placeholder="Optionnel"
                options={users?.map((u) => ({
                  value: u.id,
                  label: `${u.name} (${u.email})`,
                }))}
              />
            </Form.Item>
          )}
          <Form.Item name="expire_le" label="Date d'expiration">
            <DatePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              placeholder="Optionnel — laissez vide pour aucune expiration"
            />
          </Form.Item>
          <Form.Item name="actif" label="Badge actif" valuePropName="checked">
            <Switch defaultChecked style={{ background: "#6366f1" }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
