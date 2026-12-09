import type { CommunityTemplate } from "@aliko/validators/studio";

import type { GalleryItem } from "../utils/gallery";
import { BASE_META, BASE_TEMPLATES } from "./base-templates";
import { ALIKO_AUTHOR } from "./community";

/** Les trois modèles de base, tels que la galerie les montre (onglet « Par Aliko »). */
export const BASE_GALLERY: GalleryItem[] = BASE_TEMPLATES.map((t) => ({
  id: t.id,
  name: t.name,
  source: "aliko",
  authorId: ALIKO_AUTHOR.id,
  authorName: ALIKO_AUTHOR.name,
  job: BASE_META[t.id]?.job ?? "autre",
  style: BASE_META[t.id]?.style ?? "sobre",
  publishedAt: 0,
  uses: 0,
  saves: 0,
  globals: t.globals,
  blocks: t.blocks,
}));

export const fromCommunity = (c: CommunityTemplate): GalleryItem => ({
  ...c,
  source: "community",
});
