export type FirmwareUpdate = {
  id: string;
  version: string;
  description?: string | null;
  release_notes?: string | null;
  file_path: string;
  file_hash?: string | null;
  file_size?: number | null;
  status: 'Draft' | 'Available' | 'Deprecated' | 'Archived';
  released_at?: string | null;
  created_at: string;
  updated_at: string;
  deployments?: FirmwareDeployment[];
};

export type FirmwareDeployment = {
  id: string;
  charge_point_id: string;
  firmware_update_id: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Failed' | 'Rolled Back';
  error_message?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  chargePoint?: {
    id: string;
    nom: string;
    reference: string;
  };
  firmwareUpdate?: FirmwareUpdate;
};
