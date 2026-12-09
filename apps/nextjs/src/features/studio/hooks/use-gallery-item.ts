"use client";

import { useRouter } from "next/navigation";

import type { Report } from "@aliko/validators/studio";
import { TemplateSchema } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { useMounted } from "~/shared/hooks/use-mounted";
import {
  bookmarkCollection,
  communityCollection,
  reportCollection,
  reviewCollection,
} from "../models/store";
import { ratingStats, ROBOTS_THRESHOLD } from "../utils/gallery";
import { readabilityReport } from "../utils/readability";
import { SAMPLE_RESUME } from "../models/samples";
import { useApplyTemplate } from "./use-apply-template";
import { useResume } from "./use-resume";
import { useTemplates } from "./use-templates";
import { useAuthor } from "./use-author";
import { useCommunityData } from "./use-community-data";

const REFUSED = "le stockage de l’appareil a refusé l’enregistrement.";

/** Compteur d'un modèle de la communauté ; les modèles de base n'en ont pas. */
const bump = (id: string, key: "uses" | "saves", by: number) => {
  if (!communityCollection.has(id)) return;
  communityCollection
    .update(id, (d) => {
      d[key] = Math.max(0, (d[key] ?? 0) + by);
    })
    .when("settled").catch(() => {
      // Un compteur perdu ne coûte rien à l'utilisateur : le geste lui-même a réussi.
    });
};

/** La fiche d'un modèle : utiliser, enregistrer, signaler, noter. */
export function useGalleryItem(templateId: string) {
  const router = useRouter();
  const mounted = useMounted();
  const me = useAuthor();
  const data = useCommunityData();
  const { apply, appliedId } = useApplyTemplate();
  const templates = useTemplates();
  const mine = useResume("mine");
  const item = data.items.find((i) => i.id === templateId);
  const reviews = data.reviews
    .filter((r) => r.templateId === templateId)
    .sort((a, b) => b.createdAt - a.createdAt);
  const myReview = me ? reviews.find((r) => r.authorId === me.id) : undefined;
  const bookmarked = data.bookmarked.has(templateId);
  // L'auteur ne gonfle pas ses propres statistiques.
  const isMine = Boolean(me && item?.authorId === me.id);
  const count = (key: "uses" | "saves", by: number) => {
    if (!isMine) bump(templateId, key, by);
  };

  async function use() {
    if (await apply(templateId)) count("uses", 1);
  }

  async function toggleBookmark() {
    // Lu au moment du geste : un double clic n'enregistre pas deux fois.
    const bookmarked = bookmarkCollection.has(templateId);
    try {
      if (bookmarked) await bookmarkCollection.delete(templateId).when("settled");
      else
        await bookmarkCollection
          .insert({ id: templateId, createdAt: Date.now() })
          .when("settled");
      count("saves", bookmarked ? -1 : 1);
      toast.success(bookmarked ? "Retiré de tes modèles enregistrés" : "Modèle enregistré");
    } catch {
      toast.error(`Enregistrement impossible : ${REFUSED}`);
    }
  }

  async function report(reason: Report["reason"]) {
    try {
      await reportCollection
        .insert({ id: templateId, reason, createdAt: Date.now() })
        .when("settled");
      toast.success("Merci, le modèle est signalé. Il n’apparaît plus dans ta galerie.");
      router.push("/modeles");
    } catch {
      toast.error(`Signalement impossible : ${REFUSED}`);
    }
  }

  /** Un avis par personne et par modèle ; jamais sur son propre modèle. */
  async function rate(rating: number, comment: string) {
    if (!me || !item || isMine) return;
    const review = {
      id: `${templateId}:${me.id}`,
      templateId,
      authorId: me.id,
      authorName: me.name,
      rating,
      comment: comment.trim().slice(0, 280),
      createdAt: Date.now(),
    };
    try {
      const tx = myReview
        ? reviewCollection.update(review.id, (d) => Object.assign(d, review))
        : reviewCollection.insert(review);
      await tx.when("settled");
      toast.success(myReview ? "Avis mis à jour" : "Merci pour ton avis");
    } catch {
      toast.error(`Avis impossible : ${REFUSED}`);
    }
  }

  /** Copie personnelle d'un modèle « Par Aliko », ouverte dans le Studio. */
  function duplicate() {
    if (item?.source !== "aliko") return;
    void templates.duplicate(
      TemplateSchema.parse({ ...item, status: "published", updatedAt: 0 }),
    );
  }

  return {
    item,
    preview: mine.imported ? mine.resume : SAMPLE_RESUME,
    previewIsMine: mine.imported,
    duplicate,
    canDuplicate: item?.source === "aliko" && !templates.loading,
    compatible:
      item !== undefined &&
      readabilityReport(item).score >= ROBOTS_THRESHOLD,
    loading: !mounted || !data.ready,
    reviews,
    stats: ratingStats(reviews),
    readability: item ? readabilityReport(item) : null,
    myReview,
    canRate: Boolean(me && item && item.authorId !== me.id),
    isMine,
    bookmarked,
    applied: appliedId === templateId,
    use,
    toggleBookmark,
    report,
    rate,
  };
}
