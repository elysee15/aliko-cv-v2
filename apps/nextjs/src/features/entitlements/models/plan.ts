export type Plan = "free" | "pro";
export type Tier = "free" | "pro";
export type CountedAction = "template.create";

/** Plafonds de la matrice des droits (PRD) ; `null` = illimité. */
export const LIMITS: Record<CountedAction, Record<Plan, number | null>> = {
  "template.create": { free: 1, pro: null },
};

/** shortcut: plan fixé à Gratuit, aucune facturation ; à lire depuis la session quand le lot 02 arrive. */
export const CURRENT_PLAN: Plan = "free";
