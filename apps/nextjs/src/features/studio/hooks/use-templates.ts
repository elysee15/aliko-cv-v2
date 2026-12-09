"use client";

import { useRouter } from "next/navigation";
import { useLiveQuery } from "@tanstack/react-db";

import type { Template } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { useRights } from "~/features/entitlements";
import { useMounted } from "~/shared/hooks/use-mounted";
import { BASE_TEMPLATES } from "../models/base-templates";
import type { CommunityTemplate } from "@aliko/validators/studio";

import {
  communityCollection,
  copyTemplate,
  newTemplate,
  templateCollection,
} from "../models/store";
import { ratingStats } from "../utils/gallery";
import { useApplyTemplate } from "./use-apply-template";
import { useCommunityData } from "./use-community-data";

const STORAGE_REFUSED =
  "le stockage de l’appareil a refusé l’enregistrement.";

/** Mes modèles et modèles de base : créer, dupliquer, supprimer, appliquer au CV principal local. */
export function useTemplates() {
  const router = useRouter();
  const mounted = useMounted();
  const rights = useRights();
  const { data, isReady } = useLiveQuery((q) =>
    q.from({ t: templateCollection }).orderBy(({ t }) => t.updatedAt, "desc"),
  );
  const { appliedId, setApplied, apply } = useApplyTemplate();
  const community = useCommunityData();

  /** Lit la taille au moment du geste : un « Annuler » tardif ne contourne pas le plafond. */
  function underQuota() {
    if (rights.canCreate("template.create", templateCollection.size))
      return true;
    rights.limitReached(
      "Plafond de modèles atteint",
      "L’offre Gratuit comprend un modèle personnel. Supprime-le ou passe à Pro pour en créer d’autres.",
    );
    return false;
  }

  async function open(template: Template) {
    if (!underQuota()) return;
    try {
      await templateCollection.insert(template).when("settled");
      router.push(`/studio/${template.id}`);
    } catch {
      toast.error(`Création impossible : ${STORAGE_REFUSED}`);
    }
  }

  async function restore(
    template: Template,
    wasApplied: boolean,
    published: CommunityTemplate | undefined,
  ) {
    if (!underQuota()) return;
    try {
      await templateCollection.insert(template).when("settled");
      if (published) await communityCollection.insert(published).when("settled");
      if (wasApplied) await setApplied(template.id);
    } catch {
      toast.error(`Restauration impossible : ${STORAGE_REFUSED}`);
    }
  }

  async function remove(template: Template) {
    const wasApplied = appliedId === template.id;
    const published = communityCollection.get(template.id);
    try {
      await templateCollection.delete(template.id).when("settled");
      // Un modèle supprimé quitte aussi la galerie : son auteur ne pourrait plus le retirer.
      if (published)
        await communityCollection.delete(template.id).when("settled");
      // Le CV ne garde pas un modèle qui n'existe plus.
      if (wasApplied) await setApplied(undefined);
      toast.success("Modèle supprimé", {
        action: {
          label: "Annuler",
          onClick: () => void restore(template, wasApplied, published),
        },
      });
    } catch {
      toast.error(`Suppression impossible : ${STORAGE_REFUSED}`);
    }
  }

  return {
    templates: data,
    baseTemplates: BASE_TEMPLATES,
    appliedId,
    /** La publication communautaire d'un de mes modèles, avec ses statistiques. */
    communityOf: (id: string) => {
      const entry = community.items.find(
        (i) => i.id === id && i.source === "community",
      );
      if (!entry) return null;
      const stats = ratingStats(
        community.reviews.filter((r) => r.templateId === id),
      );
      return { uses: entry.uses, saves: entry.saves, ...stats };
    },
    loading: !mounted || !isReady,
    create: () => open(newTemplate()),
    duplicate: (t: Template) => open(copyTemplate(t)),
    remove,
    apply: (t: Template) => apply(t.id),
  };
}
