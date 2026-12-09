import type { Block, SavedBlock } from "@aliko/validators/studio";
import { TemplateGlobalsSchema } from "@aliko/validators/studio";

import { readabilityReport } from "./readability";

/** Catégories d'un bloc partagé, déduites de ce qu'il lie : rien à saisir pour l'auteur. */
export const BLOCK_CATEGORIES = {
  header: "En-tête",
  experiences: "Expérience",
  education: "Formation",
  skills: "Compétences",
  languages: "Langues",
} as const;
export type BlockCategory = keyof typeof BLOCK_CATEGORIES;

export interface BlockFilters {
  query: string;
  category?: BlockCategory;
  /** Seulement les blocs sans défaut lisible au niveau du bloc. */
  robots: boolean;
}

const flatten = (blocks: Block[]): Block[] =>
  blocks.flatMap((b) => ("children" in b ? [b, ...flatten(b.children)] : [b]));

export function categoriesOf(block: Block): Set<BlockCategory> {
  const found = new Set<BlockCategory>();
  for (const b of flatten([block])) {
    if (b.type === "repeater" || b.type === "heading") found.add(b.collection);
    if (b.type === "text" && b.field.startsWith("basics.")) found.add("header");
  }
  return found;
}

/** Les règles du score qui dépendent du modèle entier (sections, identité) ne jugent pas un bloc seul. */
const BLOCK_RULES = new Set(["multi-column", "unbound-text", "small-text"]);
const GLOBALS = TemplateGlobalsSchema.parse({});

export const isRobotFriendly = (block: Block): boolean =>
  !readabilityReport({ blocks: [block], globals: GLOBALS }).issues.some((i) =>
    BLOCK_RULES.has(i.id),
  );

const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function filterBlocks(blocks: SavedBlock[], f: BlockFilters) {
  const query = normalize(f.query.trim());
  return blocks.filter(
    (s) =>
      normalize(s.name).includes(query) &&
      (!f.category || categoriesOf(s.block).has(f.category)) &&
      (!f.robots || isRobotFriendly(s.block)),
  );
}
