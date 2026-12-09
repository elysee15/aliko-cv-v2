import type {
  Block,
  JobKey,
  Review,
  StyleKey,
  Template,
} from "@aliko/validators/studio";

import { tierOf } from "../models/catalog";
import { readabilityReport } from "./readability";
import { isParent } from "./tree";

/** Un modèle tel que la galerie le montre : modèle de base (Aliko) ou de la communauté. */
export interface GalleryItem extends Pick<Template, "globals" | "blocks"> {
  id: string;
  name: string;
  source: "aliko" | "community";
  authorId: string;
  authorName: string;
  job: JobKey;
  style: StyleKey;
  publishedAt: number;
  uses: number;
  saves: number;
}

export type GalleryTab = "all" | "aliko" | "community";
export type GallerySort = "popular" | "recent" | "rating";
export interface GalleryFilters {
  job?: JobKey;
  style?: StyleKey;
  /** Lisibilité pour les robots ≥ ROBOTS_THRESHOLD. */
  robots: boolean;
  /** Aucun bloc Pro. */
  free: boolean;
}

export const ROBOTS_THRESHOLD = 80;

export function ratingStats(reviews: Review[]) {
  if (reviews.length === 0) return { average: null, count: 0 };
  const sum = reviews.reduce((s, r) => s + r.rating, 0);
  return {
    average: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export const isFree = (blocks: Block[]): boolean =>
  blocks.every(
    (b) => tierOf(b.type) === "free" && (!isParent(b) || isFree(b.children)),
  );

function matches(item: GalleryItem, f: GalleryFilters) {
  if (f.job && item.job !== f.job) return false;
  if (f.style && item.style !== f.style) return false;
  if (f.free && !isFree(item.blocks)) return false;
  if (f.robots && readabilityReport(item).score < ROBOTS_THRESHOLD)
    return false;
  return true;
}

/** Onglet, filtres et tri de la galerie ; ce que j'ai signalé n'y apparaît plus. */
export function browseGallery(
  items: GalleryItem[],
  opts: {
    tab: GalleryTab;
    filters: GalleryFilters;
    sort: GallerySort;
    reviews: Review[];
    hidden: Set<string>;
  },
): GalleryItem[] {
  const average = (id: string) =>
    ratingStats(opts.reviews.filter((r) => r.templateId === id)).average ?? -1;
  const score: Record<GallerySort, (i: GalleryItem) => number> = {
    popular: (i) => i.uses + i.saves,
    recent: (i) => i.publishedAt,
    rating: (i) => average(i.id),
  };
  const key = score[opts.sort];
  return items
    .filter((i) => opts.tab === "all" || i.source === opts.tab)
    .filter((i) => !opts.hidden.has(i.id) && matches(i, opts.filters))
    .sort((a, b) => key(b) - key(a));
}
