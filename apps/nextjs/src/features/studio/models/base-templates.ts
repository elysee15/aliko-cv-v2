import type {
  Block,
  BlockStyle,
  CollectionKey,
  JobKey,
  StyleKey,
  Template,
} from "@aliko/validators/studio";
import { REPEATER_DEFAULTS, TemplateSchema } from "@aliko/validators/studio";

/**
 * Les trois modèles de base livrés avec le produit, pour tous : jamais éditables, seulement dupliqués.
 * Ils peuvent contenir des blocs Pro (colonnes) : modèles de base ouverts à Gratuit (PRD lot 09),
 * le droit Pro ne bloque que l'ajout d'un bloc.
 */

const BASE_PREFIX = "base-";

export function builder(prefix: string) {
  let n = 0;
  const id = () => `${prefix}${++n}`;
  const text = (field: string, style: BlockStyle = {}): Block => ({
    id: id(),
    type: "text",
    field,
    style,
  });
  const heading = (
    collection: CollectionKey,
    style: BlockStyle = {},
  ): Block => ({
    id: id(),
    type: "heading",
    collection,
    style,
  });
  const repeat = (
    collection: CollectionKey,
    children: Block[],
    style: BlockStyle = {},
  ): Block => ({
    id: id(),
    type: "repeater",
    collection,
    style,
    children,
    ...REPEATER_DEFAULTS,
  });
  const box = (children: Block[], style: BlockStyle = {}): Block => ({
    id: id(),
    type: "container",
    style,
    children,
  });
  return { text, heading, repeat, box };
}

export const item = (
  b: ReturnType<typeof builder>,
  title: string,
  sub: string,
) => [
  b.text(title, { fontWeight: "600" }),
  b.text(sub, { color: "muted" }),
  b.text("period", { color: "muted", fontSize: 8 }),
  b.text("description", { marginBottom: 8 }),
];

export const pill = (b: ReturnType<typeof builder>) => [
  b.text("name", { fontWeight: "500" }),
  b.text("level", { color: "muted" }),
];

function classic(): Block[] {
  const b = builder("c");
  return [
    b.text("basics.fullName", {
      fontSize: 22,
      fontWeight: "700",
      font: "heading",
    }),
    b.text("basics.title", { color: "accent", marginBottom: 4 }),
    b.box(
      [
        b.text("basics.email"),
        b.text("basics.phone"),
        b.text("basics.location"),
      ],
      { direction: "row", gap: 12, color: "muted", marginBottom: 12 },
    ),
    b.text("basics.summary", { marginBottom: 12 }),
    b.heading("experiences", {
      uppercase: true,
      border: "bottom",
      marginBottom: 6,
    }),
    b.repeat("experiences", item(b, "role", "company")),
    b.heading("education", {
      uppercase: true,
      border: "bottom",
      marginBottom: 6,
    }),
    b.repeat("education", item(b, "degree", "school")),
    b.heading("skills", { uppercase: true, border: "bottom", marginBottom: 6 }),
    b.repeat("skills", pill(b), { direction: "row", gap: 6 }),
  ];
}

function twoColumns(): Block[] {
  const b = builder("t");
  return [
    b.box(
      [
        b.box(
          [
            b.text("basics.fullName", { fontSize: 18, fontWeight: "700" }),
            b.text("basics.title", { color: "accent", marginBottom: 12 }),
            b.text("basics.email"),
            b.text("basics.phone"),
            b.text("basics.location", { marginBottom: 12 }),
            b.heading("skills", {
              uppercase: true,
              fontSize: 8,
              marginBottom: 4,
            }),
            b.repeat("skills", pill(b)),
            b.heading("languages", {
              uppercase: true,
              fontSize: 8,
              marginBottom: 4,
            }),
            b.repeat("languages", pill(b)),
          ],
          { width: "1/3", background: "muted", paddingX: 12, paddingY: 12 },
        ),
        b.box(
          [
            b.text("basics.summary", { marginBottom: 12 }),
            b.heading("experiences", {
              color: "accent",
              fontWeight: "600",
              marginBottom: 6,
            }),
            b.repeat("experiences", item(b, "role", "company")),
            b.heading("education", {
              color: "accent",
              fontWeight: "600",
              marginBottom: 6,
            }),
            b.repeat("education", item(b, "degree", "school")),
          ],
          { width: "2/3" },
        ),
      ],
      { direction: "row", gap: 16 },
    ),
  ];
}

function compact(): Block[] {
  const b = builder("k");
  return [
    b.text("basics.fullName", {
      fontSize: 16,
      fontWeight: "700",
      textAlign: "center",
    }),
    b.text("basics.title", {
      textAlign: "center",
      color: "muted",
      marginBottom: 8,
    }),
    b.heading("experiences", {
      fontWeight: "600",
      border: "bottom",
      marginBottom: 4,
    }),
    b.repeat("experiences", item(b, "role", "company")),
    b.heading("education", {
      fontWeight: "600",
      border: "bottom",
      marginBottom: 4,
    }),
    b.repeat("education", item(b, "degree", "school")),
  ];
}

const base = (slug: string, name: string, blocks: Block[], baseSize = 10) =>
  TemplateSchema.parse({
    id: `${BASE_PREFIX}${slug}`,
    name,
    status: "published",
    updatedAt: 0,
    globals: { baseSize },
    blocks,
  });

export const BASE_TEMPLATES: Template[] = [
  base("classique", "Classique", classic()),
  base("deux-colonnes", "Deux colonnes", twoColumns()),
  base("compact", "Compact", compact(), 9),
];

/** Métier et style des modèles de base dans la galerie (onglet « Par Aliko »). */
export const BASE_META: Record<string, { job: JobKey; style: StyleKey }> = {
  "base-classique": { job: "autre", style: "sobre" },
  "base-deux-colonnes": { job: "autre", style: "moderne" },
  "base-compact": { job: "autre", style: "compact" },
};

export const findBaseTemplate = (id: string) =>
  BASE_TEMPLATES.find((t) => t.id === id);
