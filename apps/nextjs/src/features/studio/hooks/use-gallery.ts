"use client";

import { useState } from "react";

import type {
  GalleryFilters,
  GallerySort,
  GalleryTab,
} from "../utils/gallery";
import { useMounted } from "~/shared/hooks/use-mounted";
import { browseGallery, ratingStats } from "../utils/gallery";
import { useCommunityData } from "./use-community-data";

/** Galerie `/modeles` : onglet, filtres, tri ; « Mes modèles » est servi par `useTemplates`. */
export function useGallery() {
  const mounted = useMounted();
  const data = useCommunityData();
  const [tab, setTab] = useState<GalleryTab | "mine">("all");
  const [filters, setFilters] = useState<GalleryFilters>({
    robots: false,
    free: false,
  });
  const [sort, setSort] = useState<GallerySort>("popular");

  const items =
    tab === "mine"
      ? []
      : browseGallery(data.items, {
          tab,
          filters,
          sort,
          reviews: data.reviews,
          hidden: data.hidden,
        });

  return {
    tab,
    setTab,
    filters,
    setFilters,
    sort,
    setSort,
    items,
    statsOf: (id: string) =>
      ratingStats(data.reviews.filter((r) => r.templateId === id)),
    loading: !mounted || !data.ready,
    failed: data.failed,
  };
}
