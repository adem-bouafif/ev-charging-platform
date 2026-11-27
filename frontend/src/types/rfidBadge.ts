export interface RfidBadge {
  id: number;
  code: string;
  libelle: string | null;
  user_id: number | null;
  actif: boolean;
  expire_le: string | null;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
}
