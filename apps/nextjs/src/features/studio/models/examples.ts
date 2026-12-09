import type {
  Block,
  CommunityTemplate,
  JobKey,
  SavedBlock,
  StyleKey,
} from "@aliko/validators/studio";
import {
  CommunityTemplateSchema,
  SavedBlockSchema,
} from "@aliko/validators/studio";

import { builder, item, pill } from "./base-templates";

/**
 * Exemples livrés avec le produit pour que la galerie et « Communauté » ne soient pas vides.
 * Auteurs fictifs : aucune personne réelle. Ni éditables ni comptés : aucun chiffre d'usage inventé (PRODUCT.md), compteurs à zéro. Avis et signalements restent locaux comme pour tout modèle.
 * shortcut: statiques côté client, à remplacer par de vraies publications quand la communauté passe sur tRPC + Postgres.
 */

const EXAMPLE_PREFIX = "example-";
/** 1er novembre 2026 : une date fixe, l'ordre « Récents » reste stable. */
const DAY = 86_400_000;
const EPOCH = Date.UTC(2026, 10, 1);

function developer(): Block[] {
  const b = builder("xd");
  return [
    b.box(
      [
        b.box(
          [
            b.text("basics.fullName", { fontSize: 20, fontWeight: "700" }),
            b.text("basics.title", { color: "accent" }),
          ],
          { width: "2/3" },
        ),
        b.box(
          [b.text("basics.email"), b.text("basics.website"), b.text("basics.location")],
          { width: "1/3", color: "muted", fontSize: 8 },
        ),
      ],
      { direction: "row", gap: 12, marginBottom: 12 },
    ),
    b.heading("skills", { uppercase: true, fontSize: 8, color: "muted", marginBottom: 4 }),
    b.repeat("skills", [b.text("name", { fontWeight: "500" })], {
      direction: "row",
      wrap: true,
      gap: 8,
      marginBottom: 12,
    }),
    b.heading("experiences", { fontWeight: "700", border: "bottom", marginBottom: 6 }),
    b.repeat("experiences", item(b, "role", "company")),
    b.heading("education", { fontWeight: "700", border: "bottom", marginBottom: 6 }),
    b.repeat("education", item(b, "degree", "school")),
  ];
}

function designer(): Block[] {
  const b = builder("xg");
  return [
    b.box(
      [
        b.text("basics.fullName", { fontSize: 26, fontWeight: "700", font: "heading" }),
        b.text("basics.title", { uppercase: true, fontSize: 9 }),
      ],
      { background: "accent", paddingX: 16, paddingY: 16, marginBottom: 12 },
    ),
    b.text("basics.summary", { italic: true, marginBottom: 12 }),
    b.box(
      [
        b.box(
          [
            b.heading("experiences", { color: "accent", fontWeight: "600", marginBottom: 6 }),
            b.repeat("experiences", item(b, "role", "company")),
          ],
          { width: "2/3" },
        ),
        b.box(
          [
            b.heading("skills", { color: "accent", fontWeight: "600", marginBottom: 4 }),
            b.repeat("skills", pill(b)),
            b.heading("languages", { color: "accent", fontWeight: "600", marginBottom: 4 }),
            b.repeat("languages", pill(b)),
          ],
          { width: "1/3", border: "left", paddingX: 12 },
        ),
      ],
      { direction: "row", gap: 16 },
    ),
  ];
}

function finance(): Block[] {
  const b = builder("xf");
  return [
    b.text("basics.fullName", { fontSize: 18, fontWeight: "700", textAlign: "center" }),
    b.text("basics.title", { textAlign: "center", marginBottom: 2 }),
    b.text("basics.email", { textAlign: "center", color: "muted" }),
    b.text("basics.phone", { textAlign: "center", color: "muted", marginBottom: 12 }),
    b.heading("experiences", { uppercase: true, border: "all", paddingX: 4, marginBottom: 6 }),
    b.repeat("experiences", item(b, "role", "company")),
    b.heading("education", { uppercase: true, border: "all", paddingX: 4, marginBottom: 6 }),
    b.repeat("education", item(b, "degree", "school")),
    b.heading("languages", { uppercase: true, border: "all", paddingX: 4, marginBottom: 6 }),
    b.repeat("languages", pill(b), { direction: "row", gap: 12 }),
  ];
}

function nurse(): Block[] {
  const b = builder("xs");
  return [
    b.text("basics.fullName", { fontSize: 16, fontWeight: "700" }),
    b.text("basics.title", { color: "accent", marginBottom: 2 }),
    b.text("basics.phone", { color: "muted" }),
    b.text("basics.location", { color: "muted", marginBottom: 8 }),
    b.heading("education", { fontWeight: "600", border: "bottom", marginBottom: 4 }),
    b.repeat("education", item(b, "degree", "school")),
    b.heading("experiences", { fontWeight: "600", border: "bottom", marginBottom: 4 }),
    b.repeat("experiences", item(b, "role", "company")),
  ];
}

const example = (
  slug: string,
  name: string,
  meta: { authorId: string; authorName: string; job: JobKey; style: StyleKey },
  daysAgo: number,
  blocks: Block[],
  globals: { accent?: string; baseSize?: number } = {},
): CommunityTemplate =>
  CommunityTemplateSchema.parse({
    id: `${EXAMPLE_PREFIX}${slug}`,
    name,
    ...meta,
    publishedAt: EPOCH - daysAgo * DAY,
    globals,
    blocks,
  });

const KOFFI = { authorId: "example-koffi", authorName: "Koffi A. (exemple)" };
const MARIAM = { authorId: "example-mariam", authorName: "Mariam D. (exemple)" };
const SEYDOU = { authorId: "example-seydou", authorName: "Seydou T. (exemple)" };

export const EXAMPLE_COMMUNITY: CommunityTemplate[] = [
  example(
    "dev-sobre",
    "Développeur sobre",
    { ...KOFFI, job: "tech", style: "sobre" },
    3,
    developer(),
    { accent: "#2563eb" },
  ),
  example(
    "portfolio-design",
    "Portfolio créatif",
    { ...MARIAM, job: "design", style: "creatif" },
    12,
    designer(),
    { accent: "#b4235a" },
  ),
  example(
    "analyste-finance",
    "Analyste financier",
    { ...SEYDOU, job: "finance", style: "moderne" },
    20,
    finance(),
    { accent: "#0f4c5c" },
  ),
  example(
    "soins-compact",
    "Soignant compact",
    { ...MARIAM, job: "sante", style: "compact" },
    1,
    nurse(),
    { baseSize: 9 },
  ),
];

export const findExampleTemplate = (id: string) =>
  EXAMPLE_COMMUNITY.find((t) => t.id === id);

const shared = (slug: string, name: string, block: Block, daysAgo: number): SavedBlock =>
  SavedBlockSchema.parse({
    id: `${EXAMPLE_PREFIX}block-${slug}`,
    name,
    block,
    updatedAt: EPOCH - daysAgo * DAY,
    sharedAt: EPOCH - daysAgo * DAY,
  });

function sharedBlocks(): SavedBlock[] {
  const b = builder("xb");
  return [
    shared(
      "en-tete",
      "En-tête nom + contact",
      b.box(
        [
          b.text("basics.fullName", { fontSize: 20, fontWeight: "700" }),
          b.text("basics.title", { color: "accent" }),
          b.box([b.text("basics.email"), b.text("basics.phone")], {
            direction: "row",
            gap: 12,
            color: "muted",
          }),
        ],
        { marginBottom: 12 },
      ),
      2,
    ),
    shared(
      "experiences",
      "Liste d’expériences",
      b.repeat("experiences", item(b, "role", "company")),
      5,
    ),
    shared(
      "competences",
      "Compétences en ligne",
      b.repeat("skills", [b.text("name")], {
        direction: "row",
        wrap: true,
        gap: 8,
        marginBottom: 12,
      }),
      9,
    ),
    shared(
      "langues",
      "Langues et niveaux",
      b.repeat("languages", pill(b), { marginBottom: 12 }),
      14,
    ),
  ];
}

export const EXAMPLE_BLOCKS: SavedBlock[] = sharedBlocks();
