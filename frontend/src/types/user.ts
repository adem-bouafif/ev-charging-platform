export interface Role {
  id: number;
  nom: string;
}

export interface AppUser {
  id: number;
  name: string;
  email: string;
  role_id: number | null;
  role?: Role | null;
}