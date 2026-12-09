export interface AppUser {
  name: string;
  email: string;
  image?: string | null;
  plan: "Gratuit" | "Pro";
  /** Intitulé affiché sous le nom dans la carte utilisateur. */
  role: string;
}

export interface Quota {
  label: string;
  used: number;
  limit: number;
  unit: string;
}
