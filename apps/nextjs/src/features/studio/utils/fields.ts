import type {
  Block,
  BlockType,
  CollectionKey,
  Resume,
} from "@aliko/validators/studio";

import { enclosingRepeaters } from "./tree";

export interface FieldDef {
  key: string;
  label: string;
}

export const COLLECTION_LABELS: Record<CollectionKey, string> = {
  experiences: "Expérience professionnelle",
  education: "Formation",
  skills: "Compétences",
  languages: "Langues",
};

export const RESUME_FIELDS: FieldDef[] = [
  { key: "basics.fullName", label: "Nom complet" },
  { key: "basics.title", label: "Titre" },
  { key: "basics.email", label: "E-mail" },
  { key: "basics.phone", label: "Téléphone" },
  { key: "basics.location", label: "Ville" },
  { key: "basics.website", label: "Site web" },
  { key: "basics.summary", label: "Résumé" },
];

const PERIOD: FieldDef = { key: "period", label: "Période (début – fin)" };

export const ITEM_FIELDS: Record<CollectionKey, FieldDef[]> = {
  experiences: [
    { key: "role", label: "Poste" },
    { key: "company", label: "Entreprise" },
    { key: "location", label: "Lieu" },
    PERIOD,
    { key: "description", label: "Description" },
  ],
  education: [
    { key: "degree", label: "Diplôme" },
    { key: "school", label: "École" },
    PERIOD,
    { key: "description", label: "Description" },
  ],
  skills: [
    { key: "name", label: "Compétence" },
    { key: "level", label: "Niveau" },
  ],
  languages: [
    { key: "name", label: "Langue" },
    { key: "level", label: "Niveau" },
  ],
};

/** Le répéteur le plus proche fixe le contexte : ses champs d'élément, sinon ceux du CV. */
export function contextOf(
  blocks: Block[],
  blockId: string,
): CollectionKey | null {
  const repeater = enclosingRepeaters(blocks, blockId)[0];
  return repeater?.type === "repeater" ? repeater.collection : null;
}

export const fieldsFor = (blocks: Block[], blockId: string): FieldDef[] => {
  const collection = contextOf(blocks, blockId);
  return collection ? ITEM_FIELDS[collection] : RESUME_FIELDS;
};

export const fieldLabel = (key: string): string =>
  [...RESUME_FIELDS, ...Object.values(ITEM_FIELDS).flat()].find(
    (f) => f.key === key,
  )?.label ?? key;

export function resumeFieldValue(resume: Resume, key: string): string {
  if (!key.startsWith("basics.")) return "";
  const name = key.slice("basics.".length);
  return Object.hasOwn(resume.basics, name)
    ? resume.basics[name as keyof Resume["basics"]]
    : "";
}

export function itemFieldValue(
  collection: CollectionKey,
  item: Record<string, string | undefined>,
  key: string,
): string {
  if (!ITEM_FIELDS[collection].some((f) => f.key === key)) return "";
  if (key === "period") {
    const start = item.startDate ?? "";
    // Fin vide (et non absente) = poste en cours.
    const ongoing = !item.endDate && start !== "";
    const end = ongoing ? "aujourd’hui" : (item.endDate ?? "");
    return [start, end].filter(Boolean).join(" – ");
  }
  return item[key] ?? "";
}

export interface BindingIssue {
  blockId: string;
  message: string;
}

/** Les blocs texte non liés ou liés à un champ qui n'existe pas à leur place. */
export function bindingIssues(blocks: Block[]): BindingIssue[] {
  const issues: BindingIssue[] = [];
  const visit = (list: Block[]) => {
    for (const block of list) {
      if (block.type === "text") {
        if (!block.field) {
          issues.push({
            blockId: block.id,
            message: "Ce texte n’est lié à aucun champ du CV.",
          });
        } else if (
          !fieldsFor(blocks, block.id).some((f) => f.key === block.field)
        ) {
          issues.push({
            blockId: block.id,
            message: `Le champ « ${fieldLabel(block.field)} » n’existe pas à cet endroit : choisis un champ de la liste.`,
          });
        }
      }
      if ("children" in block) visit(block.children);
    }
  };
  visit(blocks);
  return issues;
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  text: "Texte lié",
  heading: "Titre de section",
  repeater: "Répéteur",
  container: "Colonnes",
  divider: "Séparateur",
};

/** Nom lisible d'un bloc : ce qu'il affiche, sinon son type. */
export function blockName(block: Block): string {
  if (block.type === "repeater" || block.type === "heading")
    return COLLECTION_LABELS[block.collection];
  if (block.type === "text")
    return block.field ? fieldLabel(block.field) : "Texte";
  return BLOCK_LABELS[block.type];
}
