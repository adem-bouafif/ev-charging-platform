import { useState, useEffect } from "react";
import { Form, Input, Button, Alert, Card, Result } from "antd";
import { useSearchParams } from "react-router-dom";
import apiClient from "../api/client";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidToken, setInvalidToken] = useState(false);

  const email = searchParams.get("email");
  const token = searchParams.get("token");

  useEffect(() => {
    if (!email || !token) {
      setInvalidToken(true);
    }
  }, [email, token]);

  async function onFinish(values: {
    password: string;
    password_confirmation: string;
  }) {
    if (!email || !token) {
      setError("Paramètres invalides");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await apiClient.post("/auth/reset-password", {
        email,
        token,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/";
      }, 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la réinitialisation du mot de passe"
      );
    } finally {
      setLoading(false);
    }
  }

  if (invalidToken) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Card style={{ width: "100%", maxWidth: 500, borderRadius: 10 }}>
          <Result
            status="error"
            title="Lien invalide"
            subTitle="Le lien de réinitialisation est invalide ou a expiré."
            extra={
              <Button type="primary" href="/">
                Retour à la connexion
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Card style={{ width: "100%", maxWidth: 500, borderRadius: 10 }}>
          <Result
            status="success"
            title="Mot de passe réinitialisé"
            subTitle="Votre mot de passe a été réinitialisé avec succès. Redirection en cours..."
          />
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "20px",
      }}
    >
      <Card
        style={{ width: "100%", maxWidth: 450, borderRadius: 10 }}
        title={
          <div style={{ textAlign: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>⚡</div>
            <h2 style={{ margin: 0, color: "#6366f1" }}>Réinitialiser votre mot de passe</h2>
            <p style={{ margin: "5px 0 0 0", color: "#999", fontSize: 13 }}>
              EV Charge Platform
            </p>
          </div>
        }
      >
        {error && (
          <Alert
            type="error"
            message={error}
            style={{ marginBottom: 20, borderRadius: 8 }}
            showIcon
          />
        )}

        <Form layout="vertical" form={form} onFinish={onFinish} size="large">
          <Form.Item
            name="password"
            label={
              <span style={{ fontWeight: 600 }}>Nouveau mot de passe</span>
            }
            rules={[
              { required: true, message: "Mot de passe requis" },
              { min: 6, message: "Minimum 6 caractères" },
            ]}
          >
            <Input.Password placeholder="••••••••" />
          </Form.Item>

          <Form.Item
            name="password_confirmation"
            label={
              <span style={{ fontWeight: 600 }}>Confirmer le mot de passe</span>
            }
            rules={[
              { required: true, message: "Confirmation requise" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Les mots de passe ne correspondent pas")
                  );
                },
              }),
            ]}
            style={{ marginBottom: 24 }}
          >
            <Input.Password placeholder="••••••••" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{
              height: 46,
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none",
              boxShadow: "0 4px 16px rgba(99,102,241,0.5)",
            }}
          >
            Réinitialiser mon mot de passe
          </Button>
        </Form>

        <div
          style={{
            textAlign: "center",
            marginTop: 20,
            fontSize: 12,
            color: "#999",
          }}
        >
          Vous vous souvenez de votre mot de passe ?{" "}
          <a href="/" style={{ color: "#6366f1" }}>
            Se connecter
          </a>
        </div>
      </Card>
    </div>
  );
}
