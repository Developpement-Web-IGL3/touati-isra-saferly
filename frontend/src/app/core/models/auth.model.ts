export type Role = 'user' | 'admin';

export interface Utilisateur {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface ReponseAuth {
  token: string;
  user: Utilisateur;
}

export interface Identifiants {
  email: string;
  password: string;
}

export interface Inscription extends Identifiants {
  username: string;
}
