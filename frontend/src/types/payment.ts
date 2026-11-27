export type PaymentStatut = "en_attente" | "paye" | "annule";

export interface Payment {
  id: number;
  charging_session_id: number;
  charge_point_id: string;
  tariff_id: number | null;
  id_tag: string | null;
  energie_kwh: number;
  duree_minutes: number;
  montant: number;
  devise: string;
  statut: PaymentStatut;
  paye_le: string | null;
  created_at: string;
  charge_point?: { id: string; nom: string; reference: string } | null;
  tariff?: { id: number; nom: string; prix_kwh: number } | null;
}

export interface PaymentStats {
  total: number;
  en_attente: number;
  payes: number;
  revenu_total: number;
  revenu_attente: number;
  energie_totale_kwh: number;
}

export interface PaymentPaginated {
  data: Payment[];
  total: number;
  current_page: number;
  last_page: number;
}
