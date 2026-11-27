export interface Tariff {
  id: number;
  nom: string;
  description: string | null;
  prix_kwh: number;
  prix_minute: number;
  frais_demarrage: number;
  devise: string;
  actif: boolean;
  charge_points_count?: number;
  created_at: string;
}
