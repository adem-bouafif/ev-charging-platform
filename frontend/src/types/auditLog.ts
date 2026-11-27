export type AuditLog = {
  id: string;
  user_id?: string | null;
  action: 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout';
  model_type?: string | null;
  model_id?: string | null;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
};
