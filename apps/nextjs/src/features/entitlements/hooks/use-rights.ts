import { toast } from "@aliko/ui/toast";

import type { CountedAction, Tier } from "../models/plan";
import { CURRENT_PLAN } from "../models/plan";
import { canCreate, canUseTier } from "../utils/rights";

/** Toute limite d'usage passe par ici ; un plafond explique et propose « Plus tard », travail intact. */
export function useRights() {
  function limitReached(title: string, description: string) {
    toast.info(title, {
      description,
      cancel: { label: "Plus tard", onClick: () => undefined },
    });
  }

  return {
    plan: CURRENT_PLAN,
    canCreate: (action: CountedAction, owned: number) =>
      canCreate(CURRENT_PLAN, action, owned),
    canUseTier: (tier: Tier) => canUseTier(CURRENT_PLAN, tier),
    limitReached,
  };
}
