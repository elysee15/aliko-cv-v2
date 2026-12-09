"use client";

import { useMounted } from "~/shared/hooks/use-mounted";
import { ratingStats } from "../utils/gallery";
import { useCommunityData } from "./use-community-data";

/** Les modèles publiés d'un auteur, avec leur note. */
export function useAuthorPage(authorId: string) {
  const mounted = useMounted();
  const data = useCommunityData();
  const items = data.items
    .filter((i) => i.authorId === authorId && !data.hidden.has(i.id))
    .sort((a, b) => b.publishedAt - a.publishedAt);
  return {
    authorName: items[0]?.authorName ?? null,
    items,
    statsOf: (id: string) =>
      ratingStats(data.reviews.filter((r) => r.templateId === id)),
    loading: !mounted || !data.ready,
  };
}
