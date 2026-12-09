export type Plan = "free" | "pro";
export type Tier = "free" | "pro";
export type CountedAction = "template.create";

/** Plafonds de la matrice des droits (PRD) ; `null` = illimité. */
export const LIMITS: Record<CountedAction, Record<Plan, number | null>> = {
  "template.create": { free: 1, pro: null },
};

/**
 * Pro en pause : tout est gratuit et aucune mention Pro ne s'affiche.
 * shortcut: interrupteur codé en dur, repasser à `false` quand la facturation (lot 02) arrive.
 */
// `as boolean` : garde les deux branches typées et lintées pendant la pause.
export const PRO_PAUSED = true as boolean;

/** shortcut: plan fixé, aucune facturation ; à lire depuis la session quand le lot 02 arrive. */
export const CURRENT_PLAN: Plan = PRO_PAUSED ? "pro" : "free";
