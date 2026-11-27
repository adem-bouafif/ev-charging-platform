import { useState } from "react";
import { Form, Input, Button, Alert, Modal, message } from "antd";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/client";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);

  async function onFinish(values: { email: string; password: string }) {
    setError(null);
    setLoading(true);
    try {
      await login(values.email, values.password);
    } catch {
      setError("Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  }

  async function onForgotSubmit() {
    if (!forgotEmail) {
      message.error("Veuillez entrer votre email");
      return;
    }
    setForgotLoading(true);
    try {
      await apiClient.post("/auth/forgot-password", { email: forgotEmail });
      setForgotSuccess(true);
      setForgotEmail("");
      setTimeout(() => { setForgotModalOpen(false); setForgotSuccess(false); }, 3000);
    } catch {
      message.error("Email non trouvé");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">⚡</div>
          <div className="login-title">EV Charge Platform</div>
          <div className="login-subtitle">Gestion des bornes de recharge OCPP — Tunisie</div>
        </div>

        {error && (
          <Alert type="error" message={error} style={{ marginBottom: 20, borderRadius: 8 }} showIcon />
        )}

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="email"
            label={<span style={{ color: "rgba(255,255,255,0.75)", fontWeight: 600, fontSize: 13 }}>Email</span>}
            rules={[{ required: true, type: "email", message: "Email invalide" }]}
          >
            <Input
              placeholder="votre@email.com"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "#fff",
                borderRadius: 10,
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ color: "rgba(255,255,255,0.75)", fontWeight: 600, fontSize: 13 }}>Mot de passe</span>}
            rules={[{ required: true, message: "Mot de passe requis" }]}
            style={{ marginBottom: 8 }}
          >
            <Input.Password
              placeholder="••••••••"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "#fff",
                borderRadius: 10,
              }}
            />
          </Form.Item>

          <div style={{ textAlign: "right", marginBottom: 24 }}>
            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              style={{
                background: "none", border: "none",
                color: "rgba(99,102,241,0.8)", cursor: "pointer",
                fontSize: 13, padding: 0,
              }}
            >
              Mot de passe oublié ?
            </button>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{
              height: 46, borderRadius: 10, fontSize: 15, fontWeight: 700,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none", boxShadow: "0 4px 16px rgba(99,102,241,0.5)",
            }}
          >
            Se connecter
          </Button>
        </Form>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
          Accès réservé aux utilisateurs autorisés · OCPP 1.6J
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        title="Réinitialiser votre mot de passe"
        open={forgotModalOpen}
        onCancel={() => { setForgotModalOpen(false); setForgotSuccess(false); }}
        footer={null}
      >
        {forgotSuccess ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>✅</div>
            <p style={{ fontSize: 16, fontWeight: 600 }}>Email envoyé !</p>
            <p style={{ color: "#666", fontSize: 13 }}>Vérifiez votre boîte mail.</p>
          </div>
        ) : (
          <>
            <p style={{ color: "#666", marginBottom: 20 }}>
              Entrez votre adresse email pour recevoir un lien de réinitialisation.
            </p>
            <Input
              placeholder="votre@email.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              onPressEnter={onForgotSubmit}
              style={{ marginBottom: 16 }}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <Button block onClick={() => setForgotModalOpen(false)}>Annuler</Button>
              <Button type="primary" block loading={forgotLoading} onClick={onForgotSubmit}>
                Envoyer le lien
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
