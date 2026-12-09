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

const flatten = (blocks: Block[]): Block[] =>
  blocks.flatMap((b) => ("children" in b ? [b, ...flatten(b.children)] : [b]));

/** Blocs hors de tout répéteur : là seulement, un champ du CV s'affiche une fois. */
const outsideRepeaters = (blocks: Block[]): Block[] =>
  blocks.flatMap((b) =>
    b.type === "container" ? [b, ...outsideRepeaters(b.children)] : [b],
  );

const IDENTITY_FIELDS = ["basics.fullName", "basics.email", "basics.phone"];

const CORE_SECTIONS: [CollectionKey, number][] = [
  ["experiences", 15],
  ["education", 10],
  ["skills", 5],
];

/**
 * Lisibilité pour les robots de tri (ATS). Ne lit que le modèle, jamais le CV :
 * même modèle, même score. Les règles tournent dans un ordre fixe.
 */
export function readabilityReport(
  template: Pick<Template, "blocks" | "globals">,
): ReadabilityReport {
  const all = flatten(template.blocks);
  const repeated = new Set(
    all.flatMap((b) => (b.type === "repeater" ? [b.collection] : [])),
  );
  const issues: ReadabilityIssue[] = [];

  for (const [collection, points] of CORE_SECTIONS) {
    if (repeated.has(collection)) continue;
    const label = COLLECTION_LABELS[collection];
    issues.push({
      id: `missing-${collection}`,
      points,
      title: `Section « ${label} » absente`,
      detail: `Les robots cherchent cette section pour classer le CV. Ajoute un répéteur lié à « ${label} ».`,
    });
  }

  const shown = new Set(
    outsideRepeaters(template.blocks).flatMap((b) =>
      b.type === "text" ? [b.field] : [],
    ),
  );
  for (const field of IDENTITY_FIELDS) {
    if (shown.has(field)) continue;
    issues.push({
      id: `missing-${field}`,
      points: 10,
      title: `« ${fieldLabel(field)} » absent`,
      detail: `Les robots extraient ce champ pour joindre le candidat. Lie un texte à « ${fieldLabel(field)} », hors de tout répéteur.`,
    });
  }

  const headed = new Set(
    all.flatMap((b) => (b.type === "heading" ? [b.collection] : [])),
  );
  const unlabelled = COLLECTIONS.filter(
    (c) => repeated.has(c) && !headed.has(c),
  ).map((c) => COLLECTION_LABELS[c]);
  if (unlabelled.length > 0) {
    issues.push({
      id: "unlabelled-sections",
      points: 10,
      title: "Section sans titre",
      detail: `Sans titre de section standard, les robots ne savent pas ce qu'ils lisent. Ajoute un titre de section pour : ${unlabelled.join(", ")}.`,
    });
  }

  const columns = all.some(
    (b) =>
      b.type === "container" &&
      b.style.direction === "row" &&
      flatten(b.children).some(
        (c) => c.type === "text" || c.type === "repeater",
      ),
  );
  if (columns) {
    issues.push({
      id: "multi-column",
      points: 10,
      title: "Mise en page en colonnes",
      detail:
        "Beaucoup de robots lisent ligne à ligne et mélangent les colonnes. Préfère une seule colonne pour le texte du CV.",
    });
  }

  const unbound = all.filter((b) => b.type === "text" && !b.field).length;
  if (unbound > 0) {
    issues.push({
      id: "unbound-text",
      points: 10,
      title: "Textes sans champ lié",
      detail: `${unbound} ${unbound > 1 ? "textes ne sont liés" : "texte n'est lié"} à aucun champ : les robots n'y trouveront rien. Lie chaque texte à un champ du CV.`,
    });
  }

  const small =
    template.globals.baseSize < 9 ||
    all.some((b) => b.style.fontSize !== undefined && b.style.fontSize < 8);
  if (small) {
    issues.push({
      id: "small-text",
      points: 5,
      title: "Texte trop petit",
      detail:
        "Sous 9 pt pour le corps ou 8 pt pour un texte, la lecture automatique se trompe plus souvent. Augmente la taille du texte.",
    });
  }

  const lost = issues.reduce((sum, i) => sum + i.points, 0);
  return { score: Math.max(0, 100 - lost), issues };
}
