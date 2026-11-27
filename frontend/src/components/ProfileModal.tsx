import { Modal, Form, Input, Button, Tabs, message, Divider } from "antd";
import { useMutation } from "@tanstack/react-query";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ProfileModal({ open, onClose }: Props) {
  const { user } = useAuth();
  const [profileForm] = Form.useForm();
  const [pwdForm]     = Form.useForm();

  const updateProfileMutation = useMutation({
    mutationFn: (values: { name: string; email: string }) =>
      apiClient.put("/auth/profile", values),
    onSuccess: ({ data }) => {
      // Refresh stored user
      localStorage.setItem("user", JSON.stringify(data));
      window.location.reload(); // simplest way to refresh AuthContext state
    },
    onError: () => message.error("Erreur lors de la mise à jour du profil"),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (values: {
      current_password: string;
      new_password: string;
      new_password_confirmation: string;
    }) => apiClient.post("/auth/change-password", values),
    onSuccess: () => {
      message.success("Mot de passe mis à jour avec succès");
      pwdForm.resetFields();
      onClose();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? "Erreur lors du changement de mot de passe";
      message.error(msg);
    },
  });

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <Modal
      title="Mon profil"
      open={open}
      onCancel={onClose}
      footer={null}
      width={480}
    >
      {/* Avatar + info */}
      <div style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "8px 0 20px",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", fontSize: 20, fontWeight: 700, flexShrink: 0,
        }}>
          {initials}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#1a1a2e" }}>{user?.name}</div>
          <div style={{ fontSize: 13, color: "#9ca3af" }}>{user?.email}</div>
          <div style={{
            display: "inline-block", marginTop: 4,
            background: "#ede9fe", color: "#5b21b6",
            fontSize: 11, fontWeight: 600,
            padding: "2px 10px", borderRadius: 20,
          }}>
            {user?.role?.nom ?? "—"}
          </div>
        </div>
      </div>

      <Tabs
        items={[
          {
            key: "profile",
            label: "Informations",
            children: (
              <Form
                form={profileForm}
                layout="vertical"
                initialValues={{ name: user?.name, email: user?.email }}
                onFinish={(values) => updateProfileMutation.mutate(values)}
              >
                <Form.Item
                  name="name"
                  label="Nom complet"
                  rules={[{ required: true, message: "Nom requis" }]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[{ required: true, type: "email", message: "Email invalide" }]}
                >
                  <Input />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={updateProfileMutation.isPending}
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    border: "none", borderRadius: 8, fontWeight: 600, width: "100%",
                  }}
                >
                  Enregistrer les modifications
                </Button>
              </Form>
            ),
          },
          {
            key: "password",
            label: "Mot de passe",
            children: (
              <Form
                form={pwdForm}
                layout="vertical"
                onFinish={(values) => changePasswordMutation.mutate(values)}
              >
                <Form.Item
                  name="current_password"
                  label="Mot de passe actuel"
                  rules={[{ required: true, message: "Requis" }]}
                >
                  <Input.Password placeholder="••••••••" />
                </Form.Item>
                <Divider style={{ margin: "8px 0" }} />
                <Form.Item
                  name="new_password"
                  label="Nouveau mot de passe"
                  rules={[{ required: true, min: 6, message: "6 caractères minimum" }]}
                >
                  <Input.Password placeholder="••••••••" />
                </Form.Item>
                <Form.Item
                  name="new_password_confirmation"
                  label="Confirmer le nouveau mot de passe"
                  dependencies={["new_password"]}
                  rules={[
                    { required: true, message: "Requis" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("new_password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject("Les mots de passe ne correspondent pas");
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="••••••••" />
                </Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={changePasswordMutation.isPending}
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    border: "none", borderRadius: 8, fontWeight: 600, width: "100%",
                  }}
                >
                  Changer le mot de passe
                </Button>
              </Form>
            ),
          },
        ]}
      />
    </Modal>
  );
}
