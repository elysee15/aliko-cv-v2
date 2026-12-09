import type { Block, CollectionKey, Template } from "@aliko/validators/studio";
import { COLLECTIONS } from "@aliko/validators/studio";

import { COLLECTION_LABELS, fieldLabel } from "./fields";

export interface ReadabilityIssue {
  id: string;
  points: number;
  title: string;
  detail: string;
}

export interface ReadabilityReport {
  score: number;
  issues: ReadabilityIssue[];
}

type Doc = Pick<Template, "blocks" | "globals">;
type Rule = (doc: Doc, all: Block[]) => ReadabilityIssue[];

const flatten = (blocks: Block[]): Block[] =>
  blocks.flatMap((b) => ("children" in b ? [b, ...flatten(b.children)] : [b]));

/** Blocs hors de tout répéteur : là seulement, un bloc s'affiche une fois. */
const outsideRepeaters = (blocks: Block[]): Block[] =>
  blocks.flatMap((b) =>
    b.type === "container" ? [b, ...outsideRepeaters(b.children)] : [b],
  );

const repeatedCollections = (all: Block[]) =>
  new Set(all.flatMap((b) => (b.type === "repeater" ? [b.collection] : [])));

const CORE_SECTIONS: { collection: CollectionKey; points: number }[] = [
  { collection: "experiences", points: 15 },
  { collection: "education", points: 10 },
  { collection: "skills", points: 5 },
];

const missingSections: Rule = (_doc, all) => {
  const repeated = repeatedCollections(all);
  return CORE_SECTIONS.filter((s) => !repeated.has(s.collection)).map(
    ({ collection, points }) => {
      const label = COLLECTION_LABELS[collection];
      return {
        id: `missing-${collection}`,
        points,
        title: `Section « ${label} » absente`,
        detail: `Les robots cherchent cette section pour classer le CV. Ajoute un répéteur lié à « ${label} ».`,
      };
    },
  );
};

const IDENTITY_FIELDS = ["basics.fullName", "basics.email", "basics.phone"];

const missingIdentity: Rule = (doc) => {
  const shownOnce = new Set(
    outsideRepeaters(doc.blocks).flatMap((b) =>
      b.type === "text" ? [b.field] : [],
    ),
  );
  return IDENTITY_FIELDS.filter((f) => !shownOnce.has(f)).map((field) => ({
    id: `missing-${field}`,
    points: 10,
    title: `« ${fieldLabel(field)} » absent`,
    detail: `Les robots extraient ce champ pour joindre le candidat. Lie un texte à « ${fieldLabel(field)} », hors de tout répéteur.`,
  }));
};

const unlabelledSections: Rule = (doc, all) => {
  // Un titre dans le répéteur se répète à chaque élément : ce n'est pas un titre de section.
  const headed = new Set(
    outsideRepeaters(doc.blocks).flatMap((b) =>
      b.type === "heading" ? [b.collection] : [],
    ),
  );
  const repeated = repeatedCollections(all);
  const unlabelled = COLLECTIONS.filter(
    (c) => repeated.has(c) && !headed.has(c),
  ).map((c) => COLLECTION_LABELS[c]);
  if (unlabelled.length === 0) return [];
  return [
    {
      id: "unlabelled-sections",
      points: 10,
      title: "Section sans titre",
      detail: `Sans titre de section standard, les robots ne savent pas ce qu'ils lisent. Ajoute un titre de section pour : ${unlabelled.join(", ")}.`,
    },
  ];
};

const multiColumn: Rule = (_doc, all) => {
  const hasTextInColumns = all.some(
    (b) =>
      b.type === "container" &&
      b.style.direction === "row" &&
      flatten(b.children).some(
        (c) => c.type === "text" || c.type === "repeater",
      ),
  );
  if (!hasTextInColumns) return [];
  return [
    {
      id: "multi-column",
      points: 10,
      title: "Mise en page en colonnes",
      detail:
        "Beaucoup de robots lisent ligne à ligne et mélangent les colonnes. Préfère une seule colonne pour le texte du CV.",
    },
  ];
};

const unboundText: Rule = (_doc, all) => {
  const count = all.filter((b) => b.type === "text" && !b.field).length;
  if (count === 0) return [];
  return [
    {
      id: "unbound-text",
      points: 10,
      title: "Textes sans champ lié",
      detail: `${count} ${count > 1 ? "textes ne sont liés" : "texte n'est lié"} à aucun champ : les robots n'y trouveront rien. Lie chaque texte à un champ du CV.`,
    },
  ];
};

const smallText: Rule = (doc, all) => {
  // Une taille posée sur un conteneur s'hérite : elle compte aussi.
  const tooSmall =
    doc.globals.baseSize < 9 ||
    all.some((b) => b.style.fontSize !== undefined && b.style.fontSize < 8);
  if (!tooSmall) return [];
  return [
    {
      id: "small-text",
      points: 5,
      title: "Texte trop petit",
      detail:
        "Sous 9 pt pour le corps ou 8 pt pour un texte, la lecture automatique se trompe plus souvent. Augmente la taille du texte.",
    },
  ];
};

/** Ordre fixe : il fixe aussi l'ordre de la liste affichée. */
const RULES: Rule[] = [
  missingSections,
  missingIdentity,
  unlabelledSections,
  multiColumn,
  unboundText,
  smallText,
];

/**
 * Lisibilité pour les robots de tri (ATS). Ne lit que le modèle, jamais le CV :
 * même modèle, même score.
 */
export function readabilityReport(doc: Doc): ReadabilityReport {
  const all = flatten(doc.blocks);
  const issues = RULES.flatMap((rule) => rule(doc, all));
  const lost = issues.reduce((sum, i) => sum + i.points, 0);
  return { score: 100 - lost, issues };
}
