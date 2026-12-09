"use client";

import { useRouter } from "next/navigation";
import { eq, useLiveQuery } from "@tanstack/react-db";

import type { Template } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { useRights } from "~/features/entitlements";
import { useMounted } from "~/shared/hooks/use-mounted";
import { BASE_TEMPLATES } from "../models/base-templates";
import {
  copyTemplate,
  MAIN_RESUME_ID,
  newTemplate,
  resumeCollection,
  templateCollection,
} from "../models/store";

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
  const { data: resumes } = useLiveQuery((q) =>
    q.from({ r: resumeCollection }).where(({ r }) => eq(r.id, MAIN_RESUME_ID)),
  );
  const mainResume = resumes[0];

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

  const setApplied = (templateId: string | undefined) =>
    resumeCollection
      .update(MAIN_RESUME_ID, (draft) => {
        draft.templateId = templateId;
      })
      .when("settled");

  async function open(template: Template) {
    if (!underQuota()) return;
    try {
      await templateCollection.insert(template).when("settled");
      router.push(`/studio/${template.id}`);
    } catch {
      toast.error(`Création impossible : ${STORAGE_REFUSED}`);
    }
  }

  async function restore(template: Template, wasApplied: boolean) {
    if (!underQuota()) return;
    try {
      await templateCollection.insert(template).when("settled");
      if (wasApplied) await setApplied(template.id);
    } catch {
      toast.error(`Restauration impossible : ${STORAGE_REFUSED}`);
    }
  }

  async function remove(template: Template) {
    const wasApplied = mainResume?.templateId === template.id;
    try {
      await templateCollection.delete(template.id).when("settled");
      // Le CV ne garde pas un modèle qui n'existe plus.
      if (wasApplied) await setApplied(undefined);
      toast.success("Modèle supprimé", {
        action: {
          label: "Annuler",
          onClick: () => void restore(template, wasApplied),
        },
      });
    } catch {
      toast.error(`Suppression impossible : ${STORAGE_REFUSED}`);
    }
  }

  async function apply(template: Template) {
    if (!mainResume) {
      toast.error(
        "Aucun CV principal sur cet appareil : importe-le depuis le Studio, aperçu « Mon CV principal ».",
      );
      return;
    }
    try {
      await setApplied(template.id);
      toast.success("Modèle appliqué à ton CV", {
        action: {
          label: "Voir le PDF",
          onClick: () =>
            window.open(`/studio/${template.id}/imprimer?jeu=mine`, "_blank"),
        },
      });
    } catch {
      toast.error(`Application impossible : ${STORAGE_REFUSED}`);
    }
  }

  return {
    templates: data,
    baseTemplates: BASE_TEMPLATES,
    appliedId: mainResume?.templateId,
    loading: !mounted || !isReady,
    create: () => open(newTemplate()),
    duplicate: (t: Template) => open(copyTemplate(t)),
    remove,
    apply,
  };
}
