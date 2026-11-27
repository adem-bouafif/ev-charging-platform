export type SessionStatut = "en_cours" | "terminee" | "erreur";

export interface ChargingSession {
  id: number;
  charge_point_id: string;
  transaction_id: number;
  connector_id: number;
  id_tag: string | null;
  meter_start: number;
  meter_stop: number | null;
  statut: SessionStatut;
  debut_charge: string;
  fin_charge: string | null;
  energie_kwh: number | null;
  duree_minutes: number | null;
  charge_point?: {
    id: string;
    nom: string;
    reference: string;
    adresse: string;
  };
}

export interface SessionStats {
  total_sessions: number;
  en_cours: number;
  terminees: number;
  energie_totale_kwh: number;
}

export interface SessionPaginated {
  data: ChargingSession[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}
