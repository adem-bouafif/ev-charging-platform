export interface Alert {
  id: number;
  charge_point_id: string;
  type: string;
  message: string;
  etat_precedent: string | null;
  etat_nouveau: string;
  lue: boolean;
  resolue_le: string | null;
  created_at: string;
  charge_point?: {
    id: string;
    nom: string;
    reference: string;
    adresse: string;
  } | null;
}

export interface AlertStats {
  total: number;
  non_lues: number;
  actives: number;
  resolues: number;
}

export interface AlertPaginated {
  data: Alert[];
  total: number;
  current_page: number;
  last_page: number;
}
