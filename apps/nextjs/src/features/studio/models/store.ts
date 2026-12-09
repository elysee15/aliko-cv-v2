import {
  createCollection,
  localStorageCollectionOptions,
} from "@tanstack/react-db";

import type { Block, BlockType, Template } from "@aliko/validators/studio";
import {
  BookmarkSchema,
  CommunityTemplateSchema,
  REPEATER_DEFAULTS,
  ReportSchema,
  ResumeSchema,
  ReviewSchema,
  SavedBlockSchema,
  TemplateSchema,
} from "@aliko/validators/studio";

/**
 * Stockage local du Studio. shortcut: localStorage seul, pas de Postgres ;
 * passer à `@tanstack/query-db-collection` branché tRPC quand le lot 02/03 arrive.
 * Côté serveur la collection retombe en mémoire : ne lire qu'après montage.
 */
export const templateCollection = createCollection(
  localStorageCollectionOptions({
    id: "studio-templates",
    storageKey: "aliko.studio.templates",
    getKey: (template) => template.id,
    schema: TemplateSchema,
  }),
);

/** Le CV principal importé en JSON, sous l'id `main`. */
export const resumeCollection = createCollection(
  localStorageCollectionOptions({
    id: "studio-resumes",
    storageKey: "aliko.studio.resumes",
    getKey: (resume) => resume.id,
    schema: ResumeSchema,
  }),
);

export const MAIN_RESUME_ID = "main";

/** « Mes blocs » : blocs composés réutilisables ; `sharedAt` les montre à la communauté. */
export const savedBlockCollection = createCollection(
  localStorageCollectionOptions({
    id: "studio-blocks",
    storageKey: "aliko.studio.blocks",
    getKey: (block) => block.id,
    schema: SavedBlockSchema,
  }),
);

/**
 * Galerie de la communauté (lot 10). shortcut: stockage local, donc on n'y voit
 * que ses propres publications ; passer à tRPC + Postgres pour partager entre comptes.
 */
export const communityCollection = createCollection(
  localStorageCollectionOptions({
    id: "community-templates",
    storageKey: "aliko.community.templates",
    getKey: (t) => t.id,
    schema: CommunityTemplateSchema,
  }),
);

export const reviewCollection = createCollection(
  localStorageCollectionOptions({
    id: "community-reviews",
    storageKey: "aliko.community.reviews",
    getKey: (r) => r.id,
    schema: ReviewSchema,
  }),
);

/** Mes signalements : un modèle signalé disparaît de ma galerie. */
export const reportCollection = createCollection(
  localStorageCollectionOptions({
    id: "community-reports",
    storageKey: "aliko.community.reports",
    getKey: (r) => r.id,
    schema: ReportSchema,
  }),
);

export const bookmarkCollection = createCollection(
  localStorageCollectionOptions({
    id: "community-bookmarks",
    storageKey: "aliko.community.bookmarks",
    getKey: (b) => b.id,
    schema: BookmarkSchema,
  }),
);

export function newTemplate(): Template {
  return TemplateSchema.parse({
    id: crypto.randomUUID(),
    name: "Nouveau modèle",
    status: "draft",
    updatedAt: Date.now(),
  });
}

/** Copie personnelle (brouillon) d'un modèle de base ou personnel. */
export function copyTemplate(source: Template): Template {
  return TemplateSchema.parse({
    ...structuredClone(source),
    id: crypto.randomUUID(),
    name: `${source.name} (copie)`.slice(0, 80),
    status: "draft",
    updatedAt: Date.now(),
  });
}

const uid = () => crypto.randomUUID().slice(0, 8);
const text = (field: string): Block => ({
  id: uid(),
  type: "text",
  field,
  style: {},
});

/** Un bloc neuf du catalogue, avec des réglages de départ utiles. */
export function createBlock(type: BlockType): Block {
  switch (type) {
    case "text":
      return text("");
    case "heading":
      return { id: uid(), type, collection: "experiences", style: {} };
    case "divider":
      return { id: uid(), type, style: {} };
    case "container":
      return {
        id: uid(),
        type,
        style: { direction: "row", gap: 16 },
        children: [
          { id: uid(), type, style: { width: "1/2" }, children: [] },
          { id: uid(), type, style: { width: "1/2" }, children: [] },
        ],
      };
    case "repeater":
      return {
        id: uid(),
        type,
        collection: "experiences",
        style: {},
        ...REPEATER_DEFAULTS,
        children: [
          { ...text("role"), style: { fontWeight: "600" } },
          { ...text("company"), style: { color: "muted" } },
          { ...text("period"), style: { color: "muted", fontSize: 8 } },
          text("description"),
        ],
      };
  }
}
