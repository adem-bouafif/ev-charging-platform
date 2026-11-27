import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, Button, Space, Popconfirm, message, Modal, Form, Input, Select } from "antd";
import apiClient from "../api/client";
import type { AppUser, Role } from "../types/user";
import { useAuth } from "../context/AuthContext";

async function fetchUsers(): Promise<AppUser[]> {
  const { data } = await apiClient.get("/users");
  return data;
}

async function fetchRoles(): Promise<Role[]> {
  const { data } = await apiClient.get("/roles");
  return data;
}

export default function Users() {
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [modalOpen, setModalOpen]   = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [form] = Form.useForm();

  const { data: users, isLoading } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
  const { data: roles } = useQuery({ queryKey: ["roles"], queryFn: fetchRoles });

  const createMutation = useMutation({
    mutationFn: (values: { name: string; email: string; password: string; role_id: number }) =>
      apiClient.post("/users", values),
    onSuccess: () => {
      message.success("Utilisateur créé");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la création"),
  });

  const updateMutation = useMutation({
    mutationFn: (values: { name: string; email: string; role_id: number }) =>
      apiClient.put(`/users/${editingUser?.id}`, values),
    onSuccess: () => {
      message.success("Utilisateur mis à jour");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      closeModal();
    },
    onError: () => message.error("Erreur lors de la mise à jour"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/users/${id}`),
    onSuccess: () => {
      message.success("Utilisateur supprimé");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: () => message.error("Erreur lors de la suppression"),
  });

  function openCreateModal() {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  }

  function openEditModal(user: AppUser) {
    setEditingUser(user);
    form.setFieldsValue({ name: user.name, email: user.email, role_id: user.role_id });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  }

  function handleSubmit(values: { name: string; email: string; password: string; role_id: number }) {
    if (editingUser) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  }

  const total = users?.length ?? 0;

  return (
    <>
      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Utilisateurs totaux</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🛡️</div>
          <div className="stat-info">
            <div className="stat-value">{roles?.length ?? 0}</div>
            <div className="stat-label">Rôles disponibles</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Comptes actifs</div>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="content-card">
        <div className="content-card-header">
          <div>
            <div className="content-card-title">Liste des utilisateurs</div>
            <div className="content-card-sub">
              {total} utilisateur{total !== 1 ? "s" : ""} enregistré{total !== 1 ? "s" : ""}
            </div>
          </div>
          {can("users.create") && (
            <button className="btn-primary" onClick={openCreateModal}>
              <span>＋</span> Ajouter un utilisateur
            </button>
          )}
        </div>

        <div className="content-card-body">
          <Table
            rowKey="id"
            loading={isLoading}
            dataSource={users}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{
              emptyText: (
                <div className="empty-state">
                  <div className="empty-state-icon">👥</div>
                  <div className="empty-state-text">Aucun utilisateur enregistré</div>
                </div>
              ),
            }}
            columns={[
              {
                title: "Utilisateur",
                key: "user",
                render: (_, record: AppUser) => {
                  const initials = record.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);
                  return (
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontSize: 13,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}>
                        {initials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: "#1a1a2e" }}>{record.name}</div>
                        <div style={{ fontSize: 12, color: "#9ca3af" }}>{record.email}</div>
                      </div>
                    </div>
                  );
                },
              },
              {
                title: "Rôle",
                key: "role",
                render: (_, record: AppUser) => (
                  <span className="role-badge">
                    {record.role?.nom ?? "Aucun rôle"}
                  </span>
                ),
              },
              {
                title: "ID",
                dataIndex: "id",
                render: (id: number) => (
                  <span style={{ color: "#9ca3af", fontSize: 13 }}>#{id}</span>
                ),
              },
              {
                title: "Actions",
                align: "center",
                render: (_, record: AppUser) => (
                  <Space>
                    {can("users.update") && (
                      <Button
                        size="small"
                        type="text"
                        onClick={() => openEditModal(record)}
                        style={{
                          color: "#6366f1",
                          fontWeight: 600,
                          borderRadius: 6,
                          background: "#f0f4ff",
                          border: "none",
                        }}
                      >
                        ✏️ Modifier
                      </Button>
                    )}
                    {can("users.delete") && (
                      <Popconfirm
                        title="Supprimer cet utilisateur ?"
                        description="Cette action est irréversible."
                        onConfirm={() => deleteMutation.mutate(record.id)}
                        okText="Supprimer"
                        cancelText="Annuler"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          size="small"
                          type="text"
                          style={{
                            color: "#ef4444",
                            fontWeight: 600,
                            borderRadius: 6,
                            background: "#fef2f2",
                            border: "none",
                          }}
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

      {/* Modal create/edit */}
      <Modal
        title={editingUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText={editingUser ? "Enregistrer" : "Créer"}
        cancelText="Annuler"
        okButtonProps={{
          style: {
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
          },
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
          <Form.Item name="name" label="Nom complet" rules={[{ required: true, message: "Nom requis" }]}>
            <Input placeholder="Ex: Jean Dupont" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Email invalide" }]}>
            <Input placeholder="jean@example.com" />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="Mot de passe"
              rules={[{ required: true, min: 6, message: "6 caractères minimum" }]}
            >
              <Input.Password placeholder="••••••••" />
            </Form.Item>
          )}
          <Form.Item name="role_id" label="Rôle" rules={[{ required: true, message: "Rôle requis" }]}>
            <Select
              placeholder="Sélectionner un rôle"
              options={roles?.map((r) => ({ value: r.id, label: r.nom }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
