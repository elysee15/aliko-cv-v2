"use client";

import { eq, useLiveQuery } from "@tanstack/react-db";

import { toast } from "@aliko/ui/toast";

import { MAIN_RESUME_ID, resumeCollection } from "../models/store";

/** Appliquer un modèle (personnel, de base ou de la communauté) au CV principal local. */
export function useApplyTemplate() {
  const { data } = useLiveQuery((q) =>
    q.from({ r: resumeCollection }).where(({ r }) => eq(r.id, MAIN_RESUME_ID)),
  );
  const mainResume = data[0];

  const setApplied = (templateId: string | undefined) =>
    resumeCollection
      .update(MAIN_RESUME_ID, (draft) => {
        draft.templateId = templateId;
      })
      .when("settled");

  /** `true` si le CV se recompose avec le modèle. */
  async function apply(templateId: string): Promise<boolean> {
    if (!mainResume) {
      toast.error(
        "Aucun CV principal sur cet appareil : importe-le depuis le Studio, aperçu « Mon CV principal ».",
      );
      return false;
    }
    try {
      await setApplied(templateId);
      toast.success("Modèle appliqué à ton CV", {
        action: {
          label: "Voir le PDF",
          onClick: () =>
            window.open(`/studio/${templateId}/imprimer?jeu=mine`, "_blank"),
        },
      });
      return true;
    } catch {
      toast.error(
        "Application impossible : le stockage de l’appareil a refusé l’enregistrement.",
      );
      return false;
    }
  }

  return { appliedId: mainResume?.templateId, setApplied, apply };
}
