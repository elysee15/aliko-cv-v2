import type { CountedAction, Plan, Tier } from "../models/plan";
import { LIMITS } from "../models/plan";

/** Le quota se compte sur ce que l'utilisateur possède : supprimer rend la place. */
export function canCreate(plan: Plan, action: CountedAction, owned: number) {
  const limit = LIMITS[action][plan];
  return limit === null || owned < limit;
}

export function canUseTier(plan: Plan, tier: Tier) {
  return tier === "free" || plan === "pro";
}
