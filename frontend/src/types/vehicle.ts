export type Vehicle = {
  id: string;
  user_id: string;
  marque: string;
  modele: string;
  immatriculation: string;
  type_connecteur: 'CCS' | 'Type2' | 'CHAdeMO' | 'AC' | 'DC';
  capacite_batterie?: number | null;
  couleur?: string | null;
  annee?: string | null;
  notes?: string | null;
  statut: 'Actif' | 'Inactif' | 'Archived';
  created_at: string;
  updated_at: string;
};
