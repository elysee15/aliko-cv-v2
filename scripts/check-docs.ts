#!/usr/bin/env bun
/**
 * Barrière structurelle du socle documentaire.
 * Lancé par `bun run docs:check`. Aucune dépendance externe.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");

export interface DocRule {
  path: string;
  requiredHeadings: string[];
  requiredPhrases: string[];
  forbidden: { pattern: RegExp; why: string }[];
  minLines: number;
}

/** Chaque tâche du plan ajoute ici la règle du document qu'elle écrit. */
export const DOC_RULES: DocRule[] = [
  {
    path: "docs/PRD.md",
    requiredHeadings: [
      "## Préséance",
      "## Audience et problème",
      "## Périmètre v1",
      "## Lot 01 — Coque applicative",
      "## Lot 02 — Droits et facturation",
      "## Lot 03 — CV principal et versions",
      "## Lot 04 — Accueil guidé et import LinkedIn",
      "## Lot 05 — Candidatures",
      "## Lot 06 — Lettres",
      "## Lot 07 — Vitrine (restreint)",
      "## Lot 09 — Studio",
      "## Lot 13 — Paramètres (partiel)",
      "## Matrice des droits",
      "## Exigences transverses",
      "## Post-v1",
      "## Hors périmètre v1",
    ],
    requiredPhrases: [
      "En cas de conflit entre le CDC et le PRD, le PRD fait foi.",
      "créateurs de modèles",
      "resume.create",
      "resumeVersion.create",
      "letter.create",
      "template.create",
      "Plus tard",
    ],
    forbidden: [
      { pattern: /3\s*\/\s*mois/, why: "le quota mensuel de vérifications est retiré (§3.13)" },
      { pattern: /usageCounter/, why: "le compteur fenêtré n'existe pas — quotas comptés sur le réel" },
      { pattern: /\bLLM\b/, why: "aucun LLM en v1 ; le PRD ne parle pas de technologie" },
      { pattern: /drizzle|tRPC|Supabase|Stripe|Chromium/i, why: "le PRD ne contient aucune technologie" },
    ],
    minLines: 200,
  },
  {
    path: "docs/AppFlow.md",
    requiredHeadings: [
      "## Carte des routes",
      "## Coque applicative",
      "## Authentification",
      "## Studio",
      "## Surfaces publiques",
      "## Les quatre états",
      "## Transitions",
      "## Navigation desktop et mobile",
    ],
    requiredPhrases: [
      "apps/nextjs/src/app/(app)/",
      "apps/nextjs/src/app/(auth)/",
      "apps/nextjs/src/app/(studio)/studio/[templateId]",
      "Réessayer",
      "Créer une version pour Acme",
      "Écrire la lettre",
      "desktop seulement",
      "profil privé",
    ],
    forbidden: [
      { pattern: /packages\/ui\/src\//, why: "l'AppFlow ne nomme aucun composant" },
      { pattern: /\bjsonb\b|\buuid\b/i, why: "l'AppFlow ne contient aucun schéma de données" },
    ],
    minLines: 180,
  },
];

/** Règles qui s'appliquent à tout document enregistré. */
const SOURCE_OF_TRUTH = "> **Source de vérité :**";
const NOT_COVERED = "> **Ne couvre pas :**";

const GLOBAL_FORBIDDEN: { pattern: RegExp; why: string }[] = [
  { pattern: /oklch\(/i, why: "token visuel recopié — tooling/tailwind/theme.css est la seule source" },
  { pattern: /^\s*--[a-z-]+:\s*\S/im, why: "déclaration de token recopiée — theme.css est la seule source" },
  { pattern: /\bapps\/web\b/, why: "l'application réelle est apps/nextjs" },
  { pattern: /\b(TODO|TBD|à compléter|À COMPLÉTER)\b/i, why: "marqueur de rédaction inachevée" },
];

/**
 * Documents conservés tels quels. Les interdits globaux ne s'y appliquent pas :
 * le CDC écrit `apps/web` et doit continuer à l'écrire, c'est une archive.
 * Leurs phrases exigées et leurs liens restent vérifiés.
 */
const ARCHIVES = new Set(["docs/CDC.md"]);

/** Chemins cités qui n'existent pas encore et doivent être annoncés comme à créer. */
const TO_CREATE = [
  "packages/render",
  "packages/api/src/entitlement/",
];

const failures: string[] = [];

function fail(path: string, message: string): void {
  failures.push(`${path}: ${message}`);
}

/** Les liens markdown relatifs doivent résoudre sur le disque. */
function checkLinks(path: string, body: string): void {
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = linkRe.exec(body)) !== null) {
    const target = m[1]!.split("#")[0]!.trim();
    if (target === "" || /^[a-z]+:/i.test(target)) continue;
    const abs = target.startsWith("/")
      ? join(ROOT, target.slice(1))
      : resolve(ROOT, dirname(path), target);
    if (!existsSync(abs)) fail(path, `lien mort vers "${target}"`);
  }
}

/**
 * Un chemin à créer ne doit jamais être présenté comme existant.
 * Contrôle au niveau du document, pas de la ligne : un document qui cite
 * le chemin doit l'annoncer comme à créer **au moins une fois**. Exiger la
 * mention sur chaque ligne rendrait inécrivable toute phrase d'usage
 * ultérieure (« PDF via `packages/render` » en phase 7 du plan, alors que
 * la phase 0 l'a créé).
 */
function checkToCreate(path: string, body: string): void {
  for (const p of TO_CREATE) {
    if (!body.includes(p)) continue;
    const announced = body
      .split("\n")
      .some((line) => line.includes(p) && /\bcr[ée]er\b|nouveau package|n'existe pas/i.test(line));
    if (!announced) {
      fail(path, `"${p}" cité sans jamais être annoncé comme à créer`);
    }
  }
}

function checkRule(rule: DocRule): void {
  const abs = join(ROOT, rule.path);
  if (!existsSync(abs)) {
    fail(rule.path, "fichier absent");
    return;
  }
  const body = readFileSync(abs, "utf8");
  const lines = body.split("\n");

  if (lines.length < rule.minLines) {
    fail(rule.path, `${lines.length} lignes, minimum attendu ${rule.minLines}`);
  }
  if (!body.includes(SOURCE_OF_TRUTH)) fail(rule.path, `ligne "${SOURCE_OF_TRUTH}" absente`);
  if (!body.includes(NOT_COVERED)) fail(rule.path, `ligne "${NOT_COVERED}" absente`);

  for (const heading of rule.requiredHeadings) {
    if (!lines.some((l) => l.trim() === heading)) fail(rule.path, `titre absent : "${heading}"`);
  }
  for (const phrase of rule.requiredPhrases) {
    if (!body.includes(phrase)) fail(rule.path, `phrase absente : "${phrase}"`);
  }
  const globals = ARCHIVES.has(rule.path) ? [] : GLOBAL_FORBIDDEN;
  for (const { pattern, why } of [...globals, ...rule.forbidden]) {
    if (pattern.test(body)) fail(rule.path, `motif interdit ${pattern} — ${why}`);
  }
  checkLinks(rule.path, body);
  checkToCreate(rule.path, body);
}

function main(): void {
  if (DOC_RULES.length === 0) {
    fail("scripts/check-docs.ts", "DOC_RULES est vide — aucun document enregistré");
  }
  for (const rule of DOC_RULES) checkRule(rule);

  if (failures.length > 0) {
    console.error(`docs:check — ${failures.length} échec(s)\n`);
    for (const f of failures) console.error(`  ✗ ${f}`);
    process.exit(1);
  }
  console.log(`docs:check — ${DOC_RULES.length} document(s) conforme(s)`);
}

main();
