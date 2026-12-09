"use client";

import { useRouter } from "next/navigation";
import { eq, useLiveQuery } from "@tanstack/react-db";

import type { JobKey, StyleKey, Template } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { communityCollection, templateCollection } from "../models/store";
import { useAuthor } from "./use-author";

/** Publier un modèle pour la communauté (instantané signé), republier, retirer. Sans modération (PRD lot 10). */
export function useCommunityPublish(templateId: string) {
  const router = useRouter();
  const author = useAuthor();
  const { data } = useLiveQuery((q) =>
    q.from({ c: communityCollection }).where(({ c }) => eq(c.id, templateId)),
  );
  const entry = data[0];

  async function publish(
    doc: Pick<Template, "name" | "blocks" | "globals">,
    meta: { job: JobKey; style: StyleKey },
  ) {
    if (!author) {
      toast.error("Session introuvable : reconnecte-toi pour publier.");
      return;
    }
    const snapshot = {
      name: doc.name,
      blocks: structuredClone(doc.blocks),
      globals: { ...doc.globals },
      ...meta,
      authorId: author.id,
      authorName: author.name,
      publishedAt: Date.now(),
    };
    try {
      // Republier remplace l'instantané et garde les compteurs.
      const tx = entry
        ? communityCollection.update(templateId, (d) =>
            Object.assign(d, snapshot),
          )
        : communityCollection.insert({
            id: templateId,
            uses: 0,
            saves: 0,
            ...snapshot,
          });
      await tx.when("settled");
      await templateCollection
        .update(templateId, (d) => {
          d.status = "published";
          d.updatedAt = Date.now();
        })
        .when("settled");
      toast.success("Modèle publié pour la communauté", {
        action: {
          label: "Voir la fiche",
          onClick: () => router.push(`/modeles/${templateId}`),
        },
      });
    } catch {
      toast.error("La publication a échoué. Réessaie dans un instant.");
    }
  }

  async function unpublish() {
    try {
      await communityCollection.delete(templateId).when("settled");
      toast.success("Modèle retiré de la communauté");
    } catch {
      toast.error("Le retrait a échoué. Réessaie dans un instant.");
    }
  }

  return { entry, publish, unpublish };
}
