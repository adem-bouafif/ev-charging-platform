export type MaintenanceTask = {
  id: number;
  charge_point_id: string;
  titre: string;
  description?: string | null;
  priorite: 'Faible' | 'Moyenne' | 'Haute' | 'Urgente';
  statut: 'Ouverte' | 'EnCours' | 'Resolu' | 'Annulee';
  date_echeance?: string | null;
  assigned_to?: string | null;
  created_at: string;
  charge_point?: {
    id: string;
    nom: string;
    reference: string;
  };
};
