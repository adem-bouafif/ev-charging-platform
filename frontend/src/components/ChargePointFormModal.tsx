import { useEffect } from "react";
import { Modal, Form, Input, InputNumber, Select } from "antd";
import type { ChargePoint } from "../types/chargePoint";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: Partial<ChargePoint>) => void;
  initialValues?: ChargePoint | null;
  loading?: boolean;
}

export default function ChargePointFormModal({ open, onClose, onSubmit, initialValues, loading }: Props) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.resetFields();
      if (initialValues) form.setFieldsValue(initialValues);
    }
  }, [open, initialValues, form]);

  return (
    <Modal
      title={initialValues ? "Modifier la borne" : "Ajouter une borne"}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText={initialValues ? "Enregistrer" : "Créer"}
      cancelText="Annuler"
      width={560}
      okButtonProps={{
        style: {
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          border: "none",
          borderRadius: 8,
          fontWeight: 600,
        },
      }}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit} style={{ marginTop: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Form.Item name="nom" label="Nom" rules={[{ required: true, message: "Nom requis" }]}>
            <Input placeholder="Ex: Borne A1" />
          </Form.Item>
          <Form.Item name="reference" label="Référence" rules={[{ required: true, message: "Référence requise" }]}>
            <Input placeholder="Ex: REF-001" />
          </Form.Item>
          <Form.Item name="numeroSerie" label="Numéro de série" rules={[{ required: true, message: "Requis" }]}>
            <Input placeholder="Ex: SN-123456" />
          </Form.Item>
          <Form.Item name="modele" label="Modèle" rules={[{ required: true, message: "Requis" }]}>
            <Input placeholder="Ex: ChargePlus X1" />
          </Form.Item>
          <Form.Item name="fabricant" label="Fabricant" rules={[{ required: true, message: "Requis" }]}>
            <Input placeholder="Ex: ABB" />
          </Form.Item>
          <Form.Item name="versionOcpp" label="Version OCPP" rules={[{ required: true }]} initialValue="1.6">
            <Select
              options={[
                { value: "1.6", label: "OCPP 1.6J" },
                { value: "2.0.1", label: "OCPP 2.0.1" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="nombreConnecteurs"
            label="Connecteurs"
            rules={[{ required: true, message: "Requis" }]}
            initialValue={1}
          >
            <InputNumber min={1} max={20} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="puissance" label="Puissance (kW)">
            <InputNumber min={0} max={500} step={0.1} style={{ width: "100%" }} placeholder="Ex: 22" />
          </Form.Item>
          <Form.Item name="etat" label="État" rules={[{ required: true, message: "Requis" }]}>
            <Select
              options={[
                { value: "Disponible", label: "Disponible" },
                { value: "Occupee", label: "Occupée" },
                { value: "HorsService", label: "Hors service" },
                { value: "Maintenance", label: "Maintenance" },
                { value: "Deconnectee", label: "Déconnectée" },
                { value: "Defaut", label: "Défaut" },
              ]}
              placeholder="Sélectionner un état"
            />
          </Form.Item>
        </div>
        <Form.Item name="adresse" label="Adresse">
          <Input placeholder="Ex: 15 Rue de la Paix, Paris" />
        </Form.Item>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <Form.Item name="latitude" label="Latitude">
            <InputNumber
              style={{ width: "100%" }}
              placeholder="Ex: 48.8566"
              step={0.0001}
              min={-90} max={90}
            />
          </Form.Item>
          <Form.Item name="longitude" label="Longitude">
            <InputNumber
              style={{ width: "100%" }}
              placeholder="Ex: 2.3522"
              step={0.0001}
              min={-180} max={180}
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}
