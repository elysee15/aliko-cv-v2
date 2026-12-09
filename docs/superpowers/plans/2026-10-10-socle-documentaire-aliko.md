# Socle documentaire Aliko — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Écrire les sept documents de `docs/` qui déterminent par écrit l'implémentation du périmètre v1, et les câbler dans `CLAUDE.md`, de sorte qu'un agent sans contexte sache quoi construire et dans quel ordre.

**Architecture:** Le livrable est de la prose, pas du code — mais il a des invariants structurels vérifiables (chaque document déclare sa source de vérité et ce qu'il ne couvre pas ; aucun token visuel n'est recopié ; aucun lien relatif ne pointe dans le vide ; aucun chemin inexistant n'est présenté comme existant). On construit donc d'abord un vérificateur, `scripts/check-docs.ts`, lancé par `bun run docs:check`. Chaque tâche suivante ajoute d'abord sa règle au vérificateur (le test qui échoue), puis écrit le document qui la satisfait. Le vérificateur est la seule barrière automatique possible ici : il n'y a pas de test runner dans ce dépôt et la spec interdit d'en installer un.

**Tech Stack:** Markdown, TypeScript exécuté par Bun 1.3.9 (`bun scripts/check-docs.ts`), `node:fs` / `node:path` uniquement — aucune dépendance ajoutée.

**Spec:** `docs/superpowers/specs/2026-10-10-socle-documentaire-aliko-design.md`

## Global Constraints

Valeurs reprises mot pour mot de la spec. Elles s'appliquent à **toutes** les tâches.

- Sept fichiers, dans `docs/` : `PRD.md`, `TRD.md`, `AppFlow.md`, `CharteGraphique.md`, `BackendSchema.md`, `ImplementationPlan.md`, `STATE.md`. Rien d'autre n'est créé dans `docs/`.
- **Ce travail ne produit aucun code du périmètre v1.** Il produit sept documents, le vérificateur, et deux modifications de câblage (`CLAUDE.md`, bandeau de `docs/CDC.md`). Rien dans `packages/` ni `apps/` n'est touché.
- **Interdit de modifier** `DESIGN.md`, `PRODUCT.md`, `.impeccable/*`, `AGENTS.md` (ce dernier est un bloc réécrit automatiquement par `turbo`).
- **Interdit de supprimer** `apps/tanstack-start` et `apps/expo`.
- **Interdit d'installer un test runner**, et interdit d'ajouter une dépendance au `package.json` racine.
- Chaque document déclare en tête, dans cet ordre exact, deux lignes de citation :
  `> **Source de vérité :** …` puis `> **Ne couvre pas :** …`
- **Règle de préséance, texte exact à reproduire :** « En cas de conflit entre le CDC et le PRD, le PRD fait foi. » Elle figure dans `CLAUDE.md` et en tête du PRD.
- **Ordre de lecture, texte exact :** `STATE → PRD → AppFlow → BackendSchema → TRD → ImplementationPlan`
- `DESIGN.md` et `tooling/tailwind/theme.css` sont les **seules** sources des tokens visuels. Aucune valeur de token (couleur, taille, rayon, espacement) n'est recopiée dans `docs/`.
- L'application réelle est **`apps/nextjs`**. La chaîne `apps/web`, employée par le CDC, ne doit apparaître dans aucun des sept documents.
- **tRPC seul.** `next-safe-action` est écarté et ne doit être cité que comme alternative écartée, dans le TRD.
- **Aucun LLM en v1.** Le petit modèle et le RAG sont post-v1.
- Le quota « 3 vérifications d'offre par mois » du CDC est **retiré** de la matrice des droits, et le compteur fenêtré `usageCounter` n'existe pas.
- Langue des documents : **français**.
- Barrières automatiques du dépôt, inchangées : `bun run typecheck`, `bun run lint`, `bun run lint:ws`, `bun run format`. Ce plan en ajoute une : `bun run docs:check`.
- Numérotation des phases du plan d'implémentation : **0 à 10**, avec le jalon livrable **à la fin de la phase 9**.

## Review Focus

Classes d'entrée que la spec implique sans qu'aucune tâche ne les exerce spontanément. Chacune a reçu sa règle de vérification, dans la tâche nommée.

1. **Lien relatif mort.** Un document renvoie à `docs/specs/03` ou `docs/design/` — chemins que le CDC cite et qui **n'existent pas** dans ce dépôt. Le lecteur clique et tombe dans le vide. → règle générique `linksResolve` (tâche 1), appliquée à tout document enregistré.
2. **Chemin inexistant présenté comme existant.** `packages/render`, `packages/api/src/entitlement/`, `docs/ImplementationPlan.md` n'existent pas encore au moment où le TRD et le BackendSchema en parlent. Un agent qui lit « le moteur vit dans `packages/render` » part le chercher. Tout document qui cite un chemin à créer doit l'annoncer comme à créer au moins une fois. → règle `checkToCreate` (tâche 1), appliquée à tout document enregistré.
3. **Token recopié.** Une valeur `oklch(…)` ou un `--token: valeur` atterrit dans `CharteGraphique.md` et dérive silencieusement de `tooling/tailwind/theme.css`. → règle `noTokenLiterals` (tâche 1), appliquée à tous les documents.
4. **Ordre de lecture qui ment.** `CLAUDE.md` liste six documents ; si l'un n'est pas écrit, l'agent suit un lien mort dès sa première minute. → tâche 9 vérifie que chacun des sept fichiers existe **et** que `CLAUDE.md` les lie tous.
5. **`STATE.md` prévisionnel.** La spec interdit d'y décrire ce qui n'est pas fait. Un `STATE.md` livré pré-rempli de phases « à venir » est faux dès sa naissance et le restera. → règle `noForwardLooking` (tâche 8) : `STATE.md` ne contient ni « à venir », ni « prévu », ni « sera », et sa section « Fait » est vide au premier commit.

---

## File Structure

| Fichier | Responsabilité |
|---|---|
| `scripts/check-docs.ts` | **Créer.** Le vérificateur. Moteur de règles + registre `DOC_RULES`. Une seule responsabilité : dire si les documents respectent leurs invariants structurels. |
| `package.json` | **Modifier.** Ajouter le script `docs:check`. |
| `docs/PRD.md` | **Créer.** Quoi, pour qui, critères d'acceptation, matrice des droits. |
| `docs/AppFlow.md` | **Créer.** Routes, écrans, états, transitions. |
| `docs/BackendSchema.md` | **Créer.** Tables, relations, invariants, document de modèle, migrations. |
| `docs/TRD.md` | **Créer.** Décisions techniques et alternatives écartées, exploitation, sécurité. |
| `docs/CharteGraphique.md` | **Créer.** Marque, ton, assets — ce que `DESIGN.md` ne couvre pas. |
| `docs/ImplementationPlan.md` | **Créer.** Phases 0→10, tâches, critères de fin. |
| `docs/STATE.md` | **Créer.** Mémoire entre sessions. Le seul document mouvant. |
| `docs/CDC.md` | **Modifier.** Bandeau d'archive en tête. |
| `CLAUDE.md` | **Modifier.** Section `## Documentation` entre `## Overview` et `## Commands`. |

Ordre des tâches : le vérificateur d'abord ; puis le PRD (le quoi) ; puis l'AppFlow et le BackendSchema, qui se nourrissent du PRD ; puis le TRD, qui arbitre ce que les deux précédents exigent ; puis la charte, indépendante ; puis le plan, qui ordonne tout le reste ; puis `STATE.md`, qui pointe vers le plan ; puis le câblage, qui référence les sept.

---

### Task 1: Le vérificateur de documentation

**Files:**
- Create: `scripts/check-docs.ts`
- Modify: `package.json` (bloc `scripts`)

**Interfaces:**
- Consumes: rien.
- Produces:
  - `bun run docs:check` — sort 0 si tout passe, 1 sinon, en listant chaque échec sur une ligne `path: message`.
  - le type `DocRule`, que chaque tâche suivante étend :
    ```ts
    interface DocRule {
      path: string;              // chemin depuis la racine du dépôt
      requiredHeadings: string[]; // titres markdown attendus, texte exact, ligne entière
      requiredPhrases: string[];  // chaînes qui doivent apparaître telles quelles
      forbidden: { pattern: RegExp; why: string }[];
      minLines: number;
    }
    ```
  - la constante exportée `DOC_RULES: DocRule[]`, vide à l'issue de cette tâche.

- [ ] **Step 1: Écrire le vérificateur, qui échoue parce qu'il n'a rien à vérifier**

Créer `scripts/check-docs.ts` :

```ts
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
export const DOC_RULES: DocRule[] = [];

/** Règles qui s'appliquent à tout document enregistré. */
const SOURCE_OF_TRUTH = "> **Source de vérité :**";
const NOT_COVERED = "> **Ne couvre pas :**";

const GLOBAL_FORBIDDEN: { pattern: RegExp; why: string }[] = [
  { pattern: /oklch\(/i, why: "token visuel recopié — DESIGN.md est la seule source" },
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
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run scripts/check-docs.ts`
Expected: FAIL, sortie contenant `✗ scripts/check-docs.ts: DOC_RULES est vide — aucun document enregistré`, code de sortie 1.

- [ ] **Step 3: Câbler le script dans `package.json`**

Dans le bloc `"scripts"` de `package.json` racine, insérer la ligne après `"dev:next"` :

```json
    "docs:check": "bun run scripts/check-docs.ts",
```

Aucune dépendance n'est ajoutée. `scripts/` n'est pas un workspace : ce fichier n'est couvert ni par `turbo run typecheck` ni par `turbo run format`, et c'est volontaire — `bun run docs:check` est sa propre barrière.

- [ ] **Step 4: Vérifier que le câblage fonctionne**

Run: `bun run docs:check`
Expected: FAIL identique à l'étape 2 (`DOC_RULES est vide`), code de sortie 1 — ce qui prouve que le script est bien atteint par `bun run`.

- [ ] **Step 5: Commit**

```bash
git add scripts/check-docs.ts package.json
git commit -m "chore: add docs:check structural verifier for the documentation base

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: `docs/PRD.md` — quoi, et pour qui

**Files:**
- Create: `docs/PRD.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: `DocRule` et `DOC_RULES` (tâche 1).
- Produces: les **noms de lots** employés par toutes les tâches suivantes, sous la forme exacte `## Lot 01 — Coque applicative`, avec les numéros `01, 02, 03, 04, 05, 06, 07, 09, 13` ; et la **matrice des droits**, dont `AppFlow.md` (tâche 3) et `TRD.md` (tâche 5) reprennent les actions `resume.create`, `resumeVersion.create`, `letter.create`, `template.create`.

- [ ] **Step 1: Écrire la règle qui échoue**

Dans `scripts/check-docs.ts`, remplacer `export const DOC_RULES: DocRule[] = [];` par :

```ts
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
];
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/PRD.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/PRD.md`**

En-tête du fichier, littéralement :

```markdown
# PRD — Aliko

> **Source de vérité :** ce document pour le *quoi* et le *pour qui* du périmètre v1.
> **Ne couvre pas :** aucune technologie, aucun nom de table, aucun écran. Voir `TRD.md`, `BackendSchema.md`, `AppFlow.md`.

## Préséance

`docs/CDC.md` est l'archive d'origine : point de départ, non contraignant. **En cas de conflit entre le CDC et le PRD, le PRD fait foi.**
```

Puis, section par section :

- **`## Audience et problème`** — audience primaire : candidats francophones qui jonglent aujourd'hui entre un fichier CV, des lettres éparpillées et un tableur de suivi. Reformuler depuis `PRODUCT.md`, ne pas le recopier. **Audience v1 secondaire actée : les créateurs de modèles**, servis par le lot 09 — c'est une promotion par rapport à `PRODUCT.md`, le dire explicitement. Les relecteurs professionnels restent post-v1.
- **`## Périmètre v1`** — tableau des lots retenus : 01→06 complets, 09 complet, 07 restreint (page publique en lecture seule sur identifiant généré), 13 partiel (Compte, Mes données). Une ligne par lot, avec sa dépendance.
- **Une section `## Lot NN — …` par lot retenu**, chacune avec trois sous-titres `### Objectif`, `### User stories`, `### Critères d'acceptation`. Les critères sont **observables** — « l'écran affiche », « l'utilisateur obtient » — jamais « les tests passent ». Substance à reprendre du CDC §2 pour chaque lot, en retirant ce que la spec écarte :
  - **01** — barre latérale desktop, barre basse mobile à 4 entrées, badge d'actions à faire sur « Candidatures », thème clair/sombre, les quatre états globaux. **Ne pas** reprendre la direction « verre façon Apple » du CDC : elle est abandonnée, `DESIGN.md` fait foi.
  - **02** — deux offres Gratuit et Aliko Pro. Un module de droits unique répond « cet utilisateur peut-il faire X ? » et « combien lui reste-t-il de Y ? ». Fin d'abonnement : rien n'est supprimé, le surplus passe en lecture seule. Aucun blocage sans explication ni sortie « Plus tard ».
  - **03** — CV principal, version rattachée à une candidature, invariant « modifier une version n'altère jamais le principal », mise à jour depuis le principal par sections choisies, nom par défaut « Version pour <entreprise> », en-tête avec titre de poste et accroche de 300 caractères avec compteur, indicateur « Enregistré ».
  - **04** — accueil adaptatif ; mise en route en **3 étapes** (Créer ton CV → Obtenir ton lien de partage → Envoyer ta première candidature) : l'étape « Mettre à jour par message » du CDC disparaît, son lot 08 étant hors v1. Import LinkedIn en 3 étapes, attente jusqu'à 24 h, « Me le rappeler plus tard », rappel J+1 par email, carte de reprise, écran de vérification avec compteurs et décochage.
  - **05** — création en 2 étapes, extraction corrigeable des champs, score sur 100 et 3 actions avec gain de points, enchaînements « Créer une version pour Acme » et « Écrire la lettre », cinq statuts (À envoyer, Envoyée, Entretien, Offre, Refus), vue liste et vue tableau, espace candidature. Règle d'affichage : score et 3 actions **uniquement** pour « À envoyer ». Critère d'acceptation obligatoire : *deux vérifications d'un contenu inchangé donnent exactement le même score.*
  - **06** — modèles de lettre à variables en pilules, lettres liées à une candidature, alerte si une variable reste irrésolue, PDF cohérent avec le CV, enregistrer une lettre comme modèle.
  - **07 (restreint)** — page publique en lecture seule sur identifiant **généré**, basée sur un CV principal, interrupteur en ligne/hors ligne, **email et téléphone masqués par défaut**, bouton de téléchargement PDF, compteur de vues. Hors ligne affiche « profil privé », qui est un état et non une erreur.
  - **09** — éditeur plein écran de modèles et de blocs ; un modèle ne contient jamais de contenu saisi à la main, les textes sont liés à des champs du CV et les sections répétées sont des répéteurs ; trois jeux d'aperçu dont « contenu long » ; panneau de lisibilité robots dont le score est reproductible et explicable ; publication **pour soi uniquement**. Desktop seulement.
  - **13 (partiel)** — Compte (photo, prénom, nom, email, mot de passe, langue, thème) et Mes données (téléchargement de toutes les données ; suppression du compte confirmée par saisie de l'adresse email, l'écran annonçant ce qui est révoqué avant de confirmer).
- **`## Matrice des droits`** — tableau Gratuit / Pro, une ligne par action, avec le nom d'action du module de droits en première colonne : `resume.create` (1 / illimité), `resumeVersion.create` (3 / illimité), `letter.create` (2 / illimité), `template.create` (1 modèle personnel / illimité), accès aux blocs de catalogue (`free` / tous), vitrine (lien simple / complète, post-v1). **Aucune ligne « Vérifications d'offre »** : le quota tombe avec l'abandon du LLM. Sous le tableau, la règle : le parcours complet reste faisable en Gratuit ; tout plafond atteint s'accompagne d'une explication et d'une sortie « Plus tard ».
- **`## Exigences transverses`** — accessibilité (navigation clavier, contrastes, respect de *Réduire les animations*), responsive desktop et mobile pour chaque écran, les quatre états par écran, français comme langue unique d'interface, confidentialité (coordonnées masquées par défaut en public, export et suppression de compte complets, bandeau de consentement cookies).
- **`## Post-v1`** — lots 08, 10, 11, 12, l'onglet Développeurs, la vitrine complète (identifiant choisi, visibilité par section, projets, plusieurs CV principaux), la galerie communautaire et la modération, le petit modèle et le RAG. Une ligne chacun, avec sa dépendance et la mention « post-v1 ». Pas de spécification détaillée.
- **`## Hors périmètre v1`** — applications mobiles natives, candidature automatique sur sites tiers, place de marché de relecteurs ouverte, internationalisation au-delà du français.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 1 document(s) conforme(s)`, code de sortie 0.

- [ ] **Step 5: Commit**

```bash
git add docs/PRD.md scripts/check-docs.ts
git commit -m "docs: add the PRD defining the v1 scope, acceptance criteria and entitlement matrix

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: `docs/AppFlow.md` — écrans, états, transitions

**Files:**
- Create: `docs/AppFlow.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: les noms de lots et la matrice des droits du PRD (tâche 2).
- Produces: les **chemins de routes** cités par `ImplementationPlan.md` (tâche 7), sous leur forme exacte : `apps/nextjs/src/app/(app)/`, `apps/nextjs/src/app/(auth)/`, `apps/nextjs/src/app/(studio)/studio/[templateId]`, et la route publique `/<identifiant>`. Produit aussi les **quatre noms d'état** employés partout ensuite : `squelette`, `vide`, `erreur`, `succès`.

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES`, après l'entrée `docs/PRD.md` :

```ts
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
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/AppFlow.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/AppFlow.md`**

En-tête :

```markdown
# AppFlow — Aliko

> **Source de vérité :** ce document pour les écrans, leurs états et leurs transitions.
> **Ne couvre pas :** aucun composant, aucun schéma de données. Voir `PRD.md` pour le quoi, `BackendSchema.md` pour les données.
```

- **`## Carte des routes`** — un tableau : route | lot | but en une ligne. Trois groupes :
  - sous `apps/nextjs/src/app/(app)/` : accueil, candidatures (liste et tableau), espace candidature, mes CV, éditeur de CV, lettres (onglets Modèles et Lettres), mes modèles, ma vitrine, paramètres (sous-écrans **Compte** et **Mes données**), abonnement et factures ;
  - sous `apps/nextjs/src/app/(auth)/` : connexion, inscription, mot de passe oublié, réinitialisation, vérification d'adresse ;
  - hors coque : `apps/nextjs/src/app/(studio)/studio/[templateId]` et la page publique `/<identifiant>`.
- **`## Coque applicative`** — barre latérale desktop, barre basse mobile à 4 entrées, badge d'actions à faire. Pour **chaque écran** du groupe `(app)` : but, données lues, actions offertes, et les quatre états. Écrire les quatre états pour chaque écran, pas une fois pour toutes — c'est le contenu utile du document.
- **`## Authentification`** — les écrans de `(auth)`, leurs états d'erreur nommés (identifiants invalides, adresse non vérifiée, jeton expiré), et où chacun renvoie après succès.
- **`## Studio`** — route `apps/nextjs/src/app/(studio)/studio/[templateId]`, hors de la coque applicative : plein écran, sans barre latérale ni barre basse. Trois panneaux : Ajouter / Calques à gauche, page A4 au centre, Style à droite. **Le Studio est desktop seulement** ; sur mobile, la route affiche un renvoi explicite — texte et bouton de retour — et non une mise en page dégradée. Décrire l'aller-retour « Mes modèles → Studio → appliquer à un CV ».
- **`## Surfaces publiques`** — la page `/<identifiant>`, hors de toute coque et hors authentification. Lecture seule. Email et téléphone absents de la page. Interrupteur hors ligne → « profil privé », présenté comme un état et non comme une erreur.
- **`## Les quatre états`** — définition unique et réutilisable de `squelette`, `vide`, `erreur` (toujours avec un bouton « Réessayer »), `succès` (toast, avec action « Annuler » quand l'action est réversible). Les écrans ci-dessus y renvoient.
- **`## Transitions`** — un diagramme en liste ou en tableau des enchaînements, dont obligatoirement ceux du lot 05 : depuis le résultat de vérification, « **Créer une version pour Acme** » mène à l'éditeur sur la version fraîchement copiée ; « **Écrire la lettre** » mène au choix modèle ou page blanche, candidature déjà sélectionnée. Ajouter : « Corriger » renvoie à la bonne section de l'éditeur de CV, et le retour relance la vérification.
- **`## Navigation desktop et mobile`** — ce qui change entre les deux : entrées de la barre basse, repli des panneaux, et la liste des écrans qui n'ont pas de version mobile (le Studio, et lui seul).

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 2 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/AppFlow.md scripts/check-docs.ts
git commit -m "docs: add AppFlow mapping routes, screen states and transitions

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: `docs/BackendSchema.md` — données, relations, invariants

**Files:**
- Create: `docs/BackendSchema.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: les lots et la matrice des droits du PRD (tâche 2).
- Produces: les **noms de tables**, employés tels quels par `TRD.md` (tâche 5) et `ImplementationPlan.md` (tâche 7) : `resume`, `resumeSection`, `resumeEntry`, `application`, `applicationCheck`, `letterTemplate`, `letter`, `template`, `templateBlock`, `subscription`, `publicProfile`. Produit aussi le nom du format `document de modèle` et son champ de version de schéma.

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "docs/BackendSchema.md",
    requiredHeadings: [
      "## Conventions communes",
      "## Tables",
      "## Relations et cascades",
      "## Invariants métier",
      "## Le document de modèle",
      "## Stratégie de migration",
    ],
    requiredPhrases: [
      "resume", "resumeSection", "resumeEntry",
      "application", "applicationCheck",
      "letterTemplate", "letter",
      "template", "templateBlock",
      "subscription", "publicProfile",
      "uuid",
      "parentResumeId",
      "kind: 'master' | 'version'",
      "cascade",
      "drizzle-kit generate",
    ],
    forbidden: [
      { pattern: /usageCounter/, why: "aucun compteur dénormalisé — quotas comptés sur le réel" },
      { pattern: /\bPost\b(?!-)/, why: "la table Post du scaffold est supprimée" },
      { pattern: /squelette|toast|barre latérale/i, why: "le schéma ne contient aucune considération d'interface" },
    ],
    minLines: 220,
  },
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/BackendSchema.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/BackendSchema.md`**

En-tête :

```markdown
# BackendSchema — Aliko

> **Source de vérité :** ce document pour les tables, leurs colonnes et leurs relations.
> **Ne couvre pas :** aucune considération d'interface. Voir `AppFlow.md` pour les écrans, `TRD.md` pour les choix d'infrastructure.
```

Noter en tête que ce document est une **conception neuve** : la base ne contient aujourd'hui que `user` / `session` / `account` / `verification` (Better Auth) et une table de démonstration du scaffold, supprimée en phase 0. Les domaines listés au §4 du CDC décrivent un projet antérieur écarté.

- **`## Conventions communes`** — identifiants `uuid` v7 ; `createdAt` et `updatedAt` sur toutes les tables ; `userId` indexé partout ; **cascade delete depuis `user` sur toutes les tables métier**, pour que l'exigence RGPD de suppression complète soit mécanique et non procédurale.
- **`## Tables`** — une sous-section `### <nom>` par table, avec un tableau colonne | type | nullable | index | note. Contenu minimal :
  - `resume` — `kind: 'master' | 'version'`, `parentResumeId` nullable auto-référent, `applicationId` nullable, titre, accroche. Une seule table, un seul parent.
  - `resumeSection` — type de section, ordre, visible. Relationnel parce que l'ordre et la visibilité pilotent le glisser-déposer et le masquage, et doivent rester interrogeables en SQL.
  - `resumeEntry` — données en `jsonb`, validées par un schéma Zod propre au type de la section parente.
  - `application` — offre brute en texte, champs extraits (poste, entreprise, lieu, contrat), statut, `resumeId` de la version utilisée, `coverLetterId`. **L'offre est conservée en texte brut** et les transitions de statut sont **horodatées** plutôt qu'écrasées sur place.
  - `applicationCheck` — résultat de vérification, horodaté. Table d'**historique**, pas de cache : on doit pouvoir lire le score d'avant et d'après correction.
  - `letterTemplate` — texte réutilisable à variables. Interdit d'être lié à une candidature.
  - `letter` — liée à une candidature, variables résolues. La candidature est **obligatoire**.
  - `template` — propriétaire, nom, document `jsonb`, version de schéma du document, visibilité `private | published`, score ATS calculé.
  - `templateBlock` — même structure qu'un nœud de modèle, portée utilisateur ou catalogue Aliko, marque `free | pro`.
  - `subscription` — état Stripe.
  - `publicProfile` — `userId`, `slug` unique indexé, `resumeId`, `isLive`, `viewCount`.
- **`## Relations et cascades`** — le graphe depuis `user`, et pour chaque arête la règle de suppression. Dire explicitement que la cascade SQL ne couvre **pas** les fichiers stockés, dont la purge est traitée au TRD.
- **`## Invariants métier`** — au minimum : le contenu d'une version est **copié** à la création, jamais référencé, ce qui garantit que modifier une version n'altère jamais le CV principal ; « mettre à jour depuis le principal » est une copie partielle explicite déclenchée par l'utilisateur, pas un lien vivant ; une lettre exige une candidature, un modèle de lettre l'interdit ; **tous** les quotas se calculent par `count(*)` sur les tables concernées — aucun compteur dénormalisé, aucune fenêtre temporelle.
  Pour chaque invariant, ajouter la ligne « *Alternative écartée :* … » quand la spec en donne une : version = référence + diff (écartée : l'invariant devient une propriété du code et non des données) ; une table par type de section (écartée : huit tables quasi identiques, et chaque nouveau type devient une migration) ; un drapeau sur une table de lettres unique (écarté : les contraintes deviennent inexprimables en base).
- **`## Le document de modèle`** — arbre de nœuds sérialisé en `jsonb`, validé par un schéma Zod versionné. Quatre familles de nœuds : **conteneur** (pile, grille, colonnes ; disposition, espacement, fond, bordure), **texte lié** (affiche un champ du CV désigné par un chemin comme `header.title` ou `experience[].company`, jamais une chaîne saisie à la main), **répéteur** (itère sur une collection du CV et rend ses enfants une fois par élément), **décor** (filet, espace, image statique — seule famille autorisée à porter du contenu propre, parce qu'elle n'en porte aucun qui soit personnel). Le document porte en plus ses styles globaux : accent, polices, échelle de tailles, espacement de base.
  Deux règles à écrire explicitement : **versionnement du format** — le document porte un numéro de version de schéma, le moteur sait lire les versions antérieures et migre à la lecture, faute de quoi le premier changement de format casse les modèles déjà enregistrés ; **chemins de champ invalides** — un modèle peut désigner un champ qu'un CV donné ne remplit pas, le rendu ne casse jamais, le nœud se retire et son conteneur se recompose, tandis que l'éditeur signale le chemin inconnu.
  Justifier l'arbre en `jsonb` plutôt que des tables de nœuds : un modèle se lit et s'écrit toujours en entier, le relationnel n'achèterait ici que des jointures.
- **`## Stratégie de migration`** — `drizzle-kit generate` produit du SQL **commité** ; la CI vérifie qu'aucun changement de schéma n'arrive sans migration ; `bun run db:push` reste cantonné au développement local, parce qu'il est interactif et destructif.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 3 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/BackendSchema.md scripts/check-docs.ts
git commit -m "docs: add BackendSchema with tables, invariants and the template document format

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 5: `docs/TRD.md` — comment, et pourquoi pas autrement

**Files:**
- Create: `docs/TRD.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: les noms de tables du BackendSchema (tâche 4), les actions de droits du PRD (tâche 2).
- Produces: les noms employés par `ImplementationPlan.md` (tâche 7) : le package `packages/render` (à créer), le module `packages/api/src/entitlement/` (à créer), les fonctions `can(user, action)`, `remaining(user, quota)`, la procédure `entitledProcedure(action)`, la fonction `renderToPdf()`, l'interface `analyze(offer, resume) → { fields, score, actions }`, et les trois compartiments de stockage `avatars`, `template-assets`, `imports`.

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "docs/TRD.md",
    requiredHeadings: [
      "## Décisions et alternatives écartées",
      "## Découpage des packages",
      "## Flux de données",
      "## Module de droits",
      "## Stratégie d'erreur et de chargement",
      "## Sécurité",
      "## Stockage de fichiers",
      "## Email transactionnel",
      "## Exploitation",
      "## Analyse d'offre",
      "## Frontière pour le petit modèle et le RAG",
      "## Ce qui reste non tranché",
    ],
    requiredPhrases: [
      "can(user, action)",
      "remaining(user, quota)",
      "entitledProcedure(action)",
      "renderToPdf()",
      "analyze(offer, resume)",
      "avatars",
      "template-assets",
      "imports",
      "next-safe-action",
      "@react-pdf/renderer",
      "Chromium",
      "à créer",
      "Point non tranché à ce jour, à trancher avant la phase 3.",
    ],
    forbidden: [
      { pattern: /en tant qu'utilisateur/i, why: "le TRD ne contient pas de user story" },
      { pattern: /CREATE TABLE|SELECT .* FROM/i, why: "le TRD ne contient pas de SQL" },
    ],
    minLines: 240,
  },
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/TRD.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/TRD.md`**

En-tête :

```markdown
# TRD — Aliko

> **Source de vérité :** ce document pour les choix techniques et les raisons de les avoir faits.
> **Ne couvre pas :** pas de user story, pas de SQL. Voir `PRD.md` et `BackendSchema.md`.
```

- **`## Décisions et alternatives écartées`** — un tableau décision | alternative écartée | raison, puis un paragraphe par décision qui mérite plus d'une ligne. À couvrir obligatoirement :
  - **tRPC seul**, `next-safe-action` écarté — une seule couche serveur, un seul endroit où les droits s'appliquent ;
  - **Chromium headless** pour le PDF ; **`@react-pdf/renderer`** écarté — pas de navigateur à héberger, mais l'aperçu web et le PDF deviendraient deux implantations du même modèle, qui divergent ;
  - **moteur piloté par les données dès le premier jour** ; modèles de base en composants React codés en dur écartés — avec le Studio en v1, cela reviendrait à écrire deux fois le moteur ;
  - **analyse d'offre heuristique déterministe**, aucun LLM en v1 ;
  - **Supabase Storage** pour les fichiers, **Resend** pour l'email — les deux packages existent déjà dans le dépôt ;
  - **migrations SQL versionnées et commitées**, `db:push` cantonné au local.
- **`## Découpage des packages`** — `packages/db` : tout le schéma métier, `src/schema.ts` éclaté en `src/schema/{resume,application,letter,template,billing,index}.ts` re-exportés par l'index, la table de démonstration du scaffold supprimée. `packages/validators` : schémas Zod par domaine, source unique des formulaires et des entrées tRPC. `packages/api` : un router par domaine — `resume`, `resumeVersion`, `application`, `letter`, `template`, `entitlement`, `billing`, `onboarding` — et `src/router/post.ts` supprimé. **`packages/render` (nouveau package, à créer)** : schéma Zod du document de modèle, interpréteur `document + données de CV → React → HTML/print-CSS A4`, et `renderToPdf()`. **`packages/api/src/entitlement/` (à créer)** : bibliothèque, pas un router. `packages/ui` : inchangé.
- **`## Flux de données`** — route d'app Next.js → `createTRPCContext({ headers, auth })` → `appRouter` → Drizzle. Chaque app possède sa propre instance d'auth et ses propres points d'entrée tRPC ; `packages/api` reste agnostique de l'app.
- **`## Module de droits`** — deux fonctions publiques, `can(user, action)` et `remaining(user, quota)`, plus `entitledProcedure(action)` qui compose `protectedProcedure`. Expliquer pourquoi c'est structurel : une route soumise à quota qui oublie son quota ne s'écrit pas, parce que le quota est dans la procédure et non dans le corps du résolveur. **Fin d'abonnement** : rien n'est supprimé, le surplus passe en lecture seule, donc `can()` distingue `create` de `read` et `update`, et l'interface lit un état « au-delà du quota » plutôt que « bloqué ».
- **`## Stratégie d'erreur et de chargement`** — comment les quatre états de l'AppFlow se câblent : erreurs Zod aplaties dans `shape.data.zodError`, frontières d'erreur par segment de route, squelettes colocalisés. Dire ce qui remonte à l'utilisateur et ce qui ne remonte qu'au journal.
- **`## Sécurité`** — Better Auth (email/mot de passe, réinitialisation, vérification), cascade RGPD, gestion des secrets par `.env` racine et `turbo.json` `globalEnv`, durcissement des routes publiques.
- **`## Stockage de fichiers`** — Supabase Storage via `packages/supabase`. Trois compartiments : `avatars` et `template-assets` lus publiquement parce qu'ils finissent dans un PDF ou une page publique ; `imports` strictement privé et **purgé après traitement**, parce qu'un export LinkedIn contient bien plus que ce que l'utilisateur importe et que le garder serait une collecte injustifiée. **Envoi direct depuis le navigateur** par URL signée obtenue en tRPC : le fichier ne transite pas par une fonction serveur, et c'est la limite de taille de requête qui l'impose, pas une préférence. **Le chemin de stockage est préfixé par `userId`** et la suppression de compte purge le préfixe — sans quoi la cascade SQL laisse des fichiers orphelins et la suppression RGPD est incomplète.
- **`## Email transactionnel`** — Resend via `packages/email`, déjà câblé avec `reset-password` et `verify-email`. Envois v1 à ajouter : rappel J+1 d'import LinkedIn, confirmation d'abonnement et reçus, confirmation de suppression de compte. Le rappel J+1 est le **seul envoi différé** : trancher ici entre un cron d'hébergeur et une file, et retenir le plus simple qui survive à un redéploiement — écrire le choix et sa raison. Tout gabarit hérite de `packages/email/src/theme.ts`.
- **`## Exploitation`** — migrations versionnées et contrôle en CI ; **hébergement du rendu PDF** : Chromium ne tient pas dans les contraintes d'une fonction serverless ordinaire, trancher entre un binaire allégé en fonction et un service de rendu séparé, et donner le budget mémoire et le délai d'exécution retenus ; limitation de débit sur le rendu PDF, l'import de fichier et l'authentification ; observabilité des erreurs serveur et surtout des **échecs de webhook Stripe** — un webhook perdu, c'est un abonnement payé et non activé, donc file de reprise et alerte, pas seulement un journal.
- **`## Analyse d'offre`** — extraction par motifs : le poste dans les premières lignes ou après les amorces usuelles (« Poste », « Intitulé », « Nous recherchons un·e »), le contrat dans un vocabulaire fermé (CDI, CDD, stage, alternance, freelance), le lieu par liste de villes et de codes postaux français. Les champs trouvés **pré-remplissent** et restent modifiables, le libellé le dit ; un champ non trouvé reste vide, jamais deviné. **Score sur 100** : recouvrement pondéré entre les termes de l'offre et le contenu du CV — termes du titre du poste, compétences listées, termes récurrents du corps — mots vides écartés, comparaison insensible à la casse et aux accents. **Trois actions** issues d'un jeu de règles fixes, ordonnées par gain de points, chaque gain calculé en rejouant le score avec la correction appliquée, donc exact et non estimé. Écrire ce que ce choix coûte (suggestions plus génériques, ni synonyme ni reformulation : « Chef de projet » et « Project manager » comptent pour deux termes distincts) et ce qu'il gagne (coût nul, exécution immédiate, **score reproductible**).
- **`## Frontière pour le petit modèle et le RAG`** — l'analyse est exposée comme l'interface `analyze(offer, resume) → { fields, score, actions }`, dont l'heuristique est la première implémentation et le modèle sera la seconde, choisie à l'exécution. Conséquence concrète : aucun appelant, interface ou router, ne connaît la méthode employée. Et le corpus se constitue dès la v1 : offres conservées en texte brut, scores avant et après correction, **issue réelle de chaque candidature** — la seule donnée du produit qui dise si une correction a marché. Lister ce qui n'est pas fait en v1 : hébergement du modèle, base vectorielle, pipeline d'indexation, évaluation de qualité, et le consentement à l'entraînement sur des données personnelles, à trancher **avant** la première indexation.
- **`## Ce qui reste non tranché`** — l'hébergement de Chromium, avec la phrase exacte : **« Point non tranché à ce jour, à trancher avant la phase 3. »** Ajouter le déclencheur du rappel J+1 si la section Email ne l'a pas tranché, et l'outil d'observabilité retenu.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 4 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/TRD.md scripts/check-docs.ts
git commit -m "docs: add TRD recording technical decisions, discarded alternatives and operations

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 6: `docs/CharteGraphique.md` — la marque, pas les tokens

**Files:**
- Create: `docs/CharteGraphique.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: rien des tâches précédentes.
- Produces: rien que d'autres documents consomment. C'est la feuille du graphe — elle peut s'écrire à tout moment.

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "docs/CharteGraphique.md",
    requiredHeadings: [
      "## Sources des tokens",
      "## Wordmark et logo",
      "## Ton de voix",
      "## Règles d'usage de la marque",
      "## Inventaire d'assets",
      "## Do / Don't",
    ],
    requiredPhrases: [
      "DESIGN.md",
      "tooling/tailwind/theme.css",
      "n'existe pas encore",
    ],
    forbidden: [
      { pattern: /#[0-9a-f]{6}\b/i, why: "valeur de couleur recopiée" },
      { pattern: /\brem\b|\bpx\b/, why: "valeur d'échelle recopiée — DESIGN.md est la seule source" },
    ],
    minLines: 90,
  },
```

Note : la règle globale interdit déjà `oklch(` et les déclarations `--token:`. Les deux motifs ajoutés ici ferment les deux autres façons de recopier une valeur.

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/CharteGraphique.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/CharteGraphique.md`**

En-tête :

```markdown
# Charte graphique — Aliko

> **Source de vérité :** ce document pour la marque — wordmark, ton, assets, usages.
> **Ne couvre pas :** aucun token visuel. Les couleurs, l'échelle typographique, les rayons et l'espacement vivent dans `DESIGN.md` et `tooling/tailwind/theme.css`, et nulle part ailleurs.
```

- **`## Sources des tokens`** — renvoi explicite à `../DESIGN.md` et à `../tooling/tailwind/theme.css` comme **seules** sources. Écrire la règle : changer une valeur se fait dans `theme.css`, jamais par app, jamais recopié ici. Rappeler les non-négociables de `DESIGN.md` **par leur nom, sans leur valeur** : « la table de travail » (papier blanc, filets d'1px, cartes plates au repos), un seul accent et un seul bouton plein par vue, les pages CV et lettre blanches et opaques même en thème sombre, les cinq teintes de statut qui ne quittent jamais l'objet candidature et dont la pastille porte toujours son libellé, les chiffres qui peuvent changer sans rechargement en chiffres tabulaires, et l'interdiction des dégradés, des ombres colorées et des ressorts.
- **`## Wordmark et logo`** — **ce qui n'existe pas encore doit être écrit comme tel.** À ce jour le dépôt n'a ni logo ni wordmark dessiné ; le nom « Aliko » et le domaine ne sont pas verrouillés. Décrire donc ce que le wordmark devra respecter (zone de protection, taille minimale, versions monochrome et sur fond sombre, usage de la favicon) et marquer la section « n'existe pas encore ». Ne rien inventer de visuel.
- **`## Ton de voix`** — français, vouvoiement ou tutoiement : trancher et l'écrire. Phrases courtes, pas de jargon technique hors de l'onglet Développeurs (post-v1). Donner cinq couples « on écrit / on n'écrit pas » tirés d'écrans réels : un message d'erreur, un état vide, un plafond de quota (qui propose toujours « Plus tard »), une confirmation destructive, un toast de succès.
- **`## Règles d'usage de la marque`** — où le nom apparaît et où il n'apparaît jamais : absent du PDF exporté, absent de la page publique `/<identifiant>` hors d'une mention discrète de pied de page. Le CV appartient au candidat.
- **`## Inventaire d'assets`** — tableau asset | format | emplacement | état. Marquer « n'existe pas encore » tout ce qui n'est pas dans le dépôt. Ne lister comme présent que ce qui l'est réellement.
- **`## Do / Don't`** — six paires au plus, chacune portant sur une décision déjà prise ailleurs : un seul bouton plein par vue, pas de translucidité, pastille de statut toujours accompagnée de son libellé, document toujours blanc, pas de dégradé, pas de ressort en animation.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 5 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/CharteGraphique.md scripts/check-docs.ts
git commit -m "docs: add brand guidelines pointing at DESIGN.md as the only token source

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 7: `docs/ImplementationPlan.md` — l'ordre, et fini quand

**Files:**
- Create: `docs/ImplementationPlan.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES`)

**Interfaces:**
- Consumes: les lots du PRD (tâche 2), les routes de l'AppFlow (tâche 3), les tables du BackendSchema (tâche 4), les packages et fonctions du TRD (tâche 5).
- Produces: la **numérotation des tâches** que `STATE.md` (tâche 8) référence sans la recopier, sous la forme exacte `Phase N · tâche N.M`.

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "docs/ImplementationPlan.md",
    requiredHeadings: [
      "## Phase 0 — Nettoyage et socle d'exploitation",
      "## Phase 1 — Coque (lot 01)",
      "## Phase 2 — Droits et facturation (lot 02)",
      "## Phase 3 — Moteur de rendu (socle du lot 09)",
      "## Phase 4 — CV (lot 03)",
      "## Phase 5 — Accueil et import (lot 04)",
      "## Phase 6 — Candidatures (lot 05)",
      "## Phase 7 — Lettres (lot 06)",
      "## Phase 8 — Vitrine minimale (lot 07 restreint)",
      "## Phase 9 — Paramètres et conformité (lot 13 partiel)",
      "## Jalon livrable — fin de phase 9",
      "## Phase 10 — Studio (lot 09)",
      "## Protocole de clôture de phase",
    ],
    requiredPhrases: [
      "Jalon livrable",
      "barrière de mise en ligne",
      "STATE.md",
      "dans le même commit",
      "tâche 0.1",
      "tâche 10.1",
    ],
    forbidden: [
      { pattern: /\b\d+\s*(jours?|semaines?|j\/h)\b/i, why: "pas d'estimation en durée — elle n'a pas été demandée et vieillit mal" },
      { pattern: /les tests passent/i, why: "aucun test runner ; les critères de fin sont observables" },
    ],
    minLines: 260,
  },
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/ImplementationPlan.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/ImplementationPlan.md`**

En-tête :

```markdown
# Plan d'implémentation — Aliko v1

> **Source de vérité :** ce document pour l'ordre des travaux et les critères de fin.
> **Ne couvre pas :** aucune re-spécification du quoi. Voir `PRD.md`. Pour l'état réel d'avancement, voir `STATE.md`.
```

Onze phases, 0 à 10. Chacune est livrable et vérifiable seule et ne dépend que des précédentes. Pour **chaque** phase, écrire : un paragraphe d'intention, une liste de **tâches numérotées `N.M`** portant chacune ses fichiers touchés et ses dépendances, et un **critère de fin observable** — à la commande ou à l'écran.

Contenu et critère de fin par phase, à reprendre tels quels :

| Phase | Contenu | Critère de fin |
|---|---|---|
| **0** | Supprimer la table et le router de démonstration du scaffold, et sa page. Éclater `packages/db/src/schema/`. Créer `packages/render` et `packages/api/src/entitlement/`. Migrations versionnées + contrôle en CI. Observabilité des erreurs. Limitation de débit. Trancher l'hébergement de Chromium. | `bun run typecheck`, `lint`, `lint:ws` verts ; une migration générée s'applique sur base vide ; une erreur serveur provoquée remonte dans l'outil de suivi. |
| **1** | Barre latérale desktop, barre basse mobile, thème clair/sombre, états globaux réutilisables : squelette, erreur pleine page, erreur en ligne, toast de succès avec « Annuler ». | Les routes de navigation existent et naviguent ; chaque état global est rendable en isolation. |
| **2** | `can()` / `remaining()`, `entitledProcedure`, Stripe checkout et webhook avec file de reprise, écrans comparatif, abonnement, factures, emails de confirmation et reçus. | Un compte gratuit rencontre chaque quota avec une explication et une sortie « Plus tard » ; un webhook rejoué n'active pas deux fois l'abonnement. |
| **3** | Schéma Zod du document de modèle, interpréteur `document + CV → HTML/print-CSS A4`, `renderToPdf()` Chromium, les 3 modèles de base écrits **en documents de modèle**, calcul ATS déterministe. | Un même document rend à l'identique à l'écran et en PDF ; les 3 modèles de base passent le test de contenu long. |
| **4** | `resume` / `resumeSection` / `resumeEntry`, éditeur avec aperçu direct, versions, export PDF via la phase 3, stockage de la photo par URL signée. | Un CV est créé avec photo, dupliqué en version, exporté en PDF fidèle à l'aperçu. |
| **5** | Accueil adaptatif en **3 étapes**, import LinkedIn en 3 étapes avec reprise asynchrone et rappel J+1 par email, écran de vérification, purge du ZIP après traitement. | Un ZIP LinkedIn devient un CV ; le parcours survit à une interruption de 24 h ; le ZIP n'est plus en stockage après import. |
| **6** | `application`, extraction par motifs et score heuristique avec historique dans `applicationCheck`, statuts en liste et en tableau, espace candidature. | Offre collée → score → version créée → statut suivi ; deux vérifications d'un contenu inchangé donnent le même score. |
| **7** | `letterTemplate` / `letter`, variables en pilules, PDF via `packages/render`. | Lettre générée depuis un modèle, variables résolues, PDF cohérent avec le CV. |
| **8** | `publicProfile`, page publique `/<identifiant>` rendue par le moteur, interrupteur en ligne / hors ligne, coordonnées masquées par défaut, compteur de vues. | Un CV est publié puis retiré ; hors ligne affiche « profil privé » et non une erreur ; email et téléphone sont absents du HTML servi. |
| **9** | Compte (photo, identité, email, mot de passe, langue, thème), Mes données (export complet, suppression de compte avec purge du stockage), bandeau cookies, pages légales remplies. | Un compte supprimé ne laisse ni ligne en base ni fichier en stockage ; l'export rouvre toutes les données de l'utilisateur. |
| **10** | `template` / `templateBlock`, route plein écran à trois panneaux, canevas sur le moteur de rendu, calques, panneau Style, répéteurs, annuler/rétablir, 3 jeux d'aperçu, panneau ATS, publication pour soi. | Un modèle est créé de zéro, lié aux champs d'un CV réel, et appliqué à ce CV ; le PDF obtenu est conforme au canevas. |

- **`## Jalon livrable — fin de phase 9`**, en séparation explicite entre les phases 9 et 10, pas en remarque de passage. Écrire : les phases 0 à 9 forment un produit complet, légal et expédiable — un candidat y crée son CV, l'exporte en PDF, prépare une candidature avec sa version de CV et sa lettre, suit l'issue, partage un lien public, et peut partir avec ses données. Le Studio vient **après** ce jalon, et la décision de l'engager se prend à ce moment-là, au vu du produit réel ; il reste dans la v1, mais rien n'en dépend.
  Ajouter les deux justifications d'ordre : **le moteur avant le CV**, parce que l'aperçu direct du lot 03 en dépend et que le construire après obligerait à écrire un aperçu jetable ; **le Studio en dernier**, parce que rien d'autre n'en dépend et qu'il est à lui seul la plus grosse surface de la v1.
  Écrire enfin que **la phase 9 est une barrière de mise en ligne** : tant qu'export et suppression de compte n'existent pas, le produit ne peut pas être ouvert au public, quel que soit l'état du reste.
- **`## Protocole de clôture de phase`** — toute phase se clôt par la mise à jour de `STATE.md`, **dans le même commit** que son dernier changement de code. C'est une condition de fin au même titre que le critère observable ; séparer les deux garantit que la mémoire dérive.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 6 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/ImplementationPlan.md scripts/check-docs.ts
git commit -m "docs: add the eleven-phase implementation plan with observable completion criteria

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 8: `docs/STATE.md` — la mémoire entre sessions

**Files:**
- Create: `docs/STATE.md`
- Modify: `scripts/check-docs.ts` (ajout dans `DOC_RULES` + règle `noForwardLooking`)

**Interfaces:**
- Consumes: la numérotation `Phase N · tâche N.M` du plan (tâche 7).
- Produces: le fichier que `CLAUDE.md` (tâche 9) désigne comme « lu en premier, écrit en dernier ».

- [ ] **Step 1: Écrire la règle qui échoue**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "docs/STATE.md",
    requiredHeadings: [
      "## Phase en cours",
      "## Fait",
      "## Décisions prises en route",
      "## Écarts au plan",
      "## Pièges rencontrés",
      "## Prochaine action",
    ],
    requiredPhrases: [
      "ImplementationPlan.md",
      "Phase 0",
      "lu en premier, écrit en dernier",
    ],
    forbidden: [
      { pattern: /\bà venir\b/i, why: "STATE.md ne décrit jamais ce qui n'est pas fait" },
      { pattern: /\bprévu\b|\bprévision/i, why: "rien de prévisionnel dans STATE.md — c'est le rôle du plan" },
      { pattern: /\bsera\b|\bseront\b/i, why: "STATE.md s'écrit au passé et au présent, jamais au futur" },
    ],
    minLines: 30,
  },
```

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL avec `✗ docs/STATE.md: fichier absent`.

- [ ] **Step 3: Écrire `docs/STATE.md`**

Le fichier naît **vide de réalisations**, parce qu'aucune phase du plan d'implémentation n'est commencée : ce travail-ci produit la documentation, pas le code v1. Contenu littéral à écrire :

```markdown
# STATE — où en est Aliko

> **Source de vérité :** ce document pour l'état réel d'avancement.
> **Ne couvre pas :** rien de prévisionnel. Ce qui n'est pas fait n'est pas décrit ici — voir `ImplementationPlan.md`.

Protocole : ce fichier est **lu en premier, écrit en dernier**. Chaque phase du plan se clôt par sa mise à jour, dans le même commit que son dernier changement de code.

Les tâches sont désignées par leur numéro dans `ImplementationPlan.md` (`Phase N · tâche N.M`), jamais recopiées.

## Phase en cours

Aucune. Le socle documentaire vient d'être écrit ; l'implémentation commence à **Phase 0 · tâche 0.1**.

## Fait

| Phase | Clôturée le | Commit |
|---|---|---|
| — | — | — |

## Décisions prises en route

Aucune pour l'instant. Toute décision non prévue par `docs/superpowers/specs/2026-10-10-socle-documentaire-aliko-design.md` s'inscrit ici avec sa raison.

## Écarts au plan

Aucun.

## Pièges rencontrés

Aucun.

## Prochaine action

Ouvrir `ImplementationPlan.md` à la **Phase 0** et exécuter la tâche 0.1.
```

Attention en écrivant : le vérificateur refuse « à venir », « prévu », « sera » et « seront ». Formuler au présent et au passé.

- [ ] **Step 4: Lancer le vérificateur pour le voir passer**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 7 document(s) conforme(s)`.

- [ ] **Step 5: Commit**

```bash
git add docs/STATE.md scripts/check-docs.ts
git commit -m "docs: add STATE.md as the cross-session memory, empty of achievements

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 9: Câblage — bandeau du CDC et section Documentation de `CLAUDE.md`

**Files:**
- Modify: `docs/CDC.md:1-6` (bandeau inséré après le titre)
- Modify: `CLAUDE.md` (section insérée entre `## Overview` et `## Commands`)
- Modify: `scripts/check-docs.ts` (règles sur `CLAUDE.md` et `docs/CDC.md`)

**Interfaces:**
- Consumes: les sept documents (tâches 2 à 8).
- Produces: le point d'entrée unique de tout agent qui ouvre ce dépôt.

- [ ] **Step 1: Écrire les deux règles qui échouent**

Ajouter à `DOC_RULES` :

```ts
  {
    path: "CLAUDE.md",
    requiredHeadings: ["## Documentation"],
    requiredPhrases: [
      "docs/STATE.md",
      "docs/PRD.md",
      "docs/AppFlow.md",
      "docs/BackendSchema.md",
      "docs/TRD.md",
      "docs/ImplementationPlan.md",
      "docs/CharteGraphique.md",
      "STATE → PRD → AppFlow → BackendSchema → TRD → ImplementationPlan",
      "En cas de conflit entre le CDC et le PRD, le PRD fait foi.",
      "lu en premier, écrit en dernier",
      "bun run docs:check",
    ],
    forbidden: [],
    minLines: 80,
  },
  {
    path: "docs/CDC.md",
    requiredHeadings: [],
    requiredPhrases: [
      "Archive",
      "point de départ, non contraignant",
      "En cas de conflit entre le CDC et le PRD, le PRD fait foi.",
      "n'existent pas dans ce dépôt",
    ],
    forbidden: [],
    minLines: 180,
  },
```

`docs/CDC.md` figure déjà dans `ARCHIVES` (tâche 1) : les interdits globaux ne s'y appliquent pas, et il garde donc son `apps/web` d'origine. Ses phrases exigées et ses liens restent vérifiés.

Note : `CLAUDE.md` et `docs/CDC.md` doivent eux aussi porter les deux lignes `Source de vérité` / `Ne couvre pas`, puisque la vérification est générique. Les écrire à l'étape 3, dans la section `## Documentation` pour `CLAUDE.md` et dans le bandeau pour le CDC.

- [ ] **Step 2: Lancer le vérificateur pour le voir échouer**

Run: `bun run docs:check`
Expected: FAIL, au moins `✗ CLAUDE.md: titre absent : "## Documentation"` et `✗ docs/CDC.md: phrase absente : "Archive"`.

- [ ] **Step 3: Écrire le bandeau du CDC et la section de `CLAUDE.md`**

Dans `docs/CDC.md`, insérer juste après la ligne `**Sources :** …` et avant le `---` :

```markdown
> **Archive.** Ce cahier des charges est le **point de départ, non contraignant** du produit.
> **En cas de conflit entre le CDC et le PRD, le PRD fait foi.** Voir `PRD.md`.
> Les chemins `docs/specs/01` à `13` et `docs/design/` cités ci-dessus **n'existent pas dans ce dépôt** : ils appartenaient à un projet antérieur, écarté. De même, le CDC écrit `apps/web` là où l'application réelle est `apps/nextjs`.
> **Source de vérité :** aucune. Ce document est conservé pour sa substance fonctionnelle.
> **Ne couvre pas :** l'état réel du produit ni le périmètre v1 retenu. Voir `PRD.md` et `STATE.md`.
```

Dans `CLAUDE.md`, insérer entre la fin de `## Overview` et la ligne `## Commands` :

```markdown
## Documentation

> **Source de vérité :** `docs/` pour tout ce qui concerne le produit ; ce fichier pour l'outillage du dépôt.
> **Ne couvre pas :** le détail du périmètre v1 — il est dans `docs/PRD.md`.

Avant d'écrire du code dans ce dépôt, lire les documents de `docs/` dans cet ordre :

**STATE → PRD → AppFlow → BackendSchema → TRD → ImplementationPlan**

`docs/STATE.md` ouvre la lecture parce qu'il est le seul à dire ce qui est **déjà fait** : lire le plan avant lui, c'est risquer de reconstruire une phase close.

| Document | Répond à |
|---|---|
| [docs/STATE.md](docs/STATE.md) | Où on en est réellement — phase en cours, décisions prises en route, prochaine action |
| [docs/PRD.md](docs/PRD.md) | Quoi, et pour qui : périmètre v1, user stories, critères d'acceptation, matrice des droits |
| [docs/AppFlow.md](docs/AppFlow.md) | Quels écrans, quels états, quelles transitions |
| [docs/BackendSchema.md](docs/BackendSchema.md) | Quelles données, quelles relations, quels invariants |
| [docs/TRD.md](docs/TRD.md) | Comment, et pourquoi pas autrement |
| [docs/ImplementationPlan.md](docs/ImplementationPlan.md) | Dans quel ordre, et fini quand |
| [docs/CharteGraphique.md](docs/CharteGraphique.md) | Quelle marque, quel ton — les tokens restent dans `DESIGN.md` |

**Préséance.** `docs/CDC.md` est l'archive d'origine, point de départ non contraignant. **En cas de conflit entre le CDC et le PRD, le PRD fait foi.**

**Mémoire entre sessions.** `docs/STATE.md` est **lu en premier, écrit en dernier**. Chaque phase du plan se clôt par sa mise à jour, dans le même commit que son dernier changement de code.

Barrière automatique de ces documents : `bun run docs:check`.
```

Ne rien supprimer d'autre dans `CLAUDE.md`.

- [ ] **Step 4: Lancer toutes les barrières**

Run: `bun run docs:check`
Expected: PASS — `docs:check — 9 document(s) conforme(s)`.

Run: `bun run typecheck && bun run lint && bun run lint:ws`
Expected: PASS pour les trois — aucun fichier de workspace n'a changé, donc aucune régression possible ; cette exécution le confirme plutôt qu'elle ne le suppose.

Run: `bun run format`
Expected: PASS. `format` est un `turbo run format` : il ne visite que les workspaces, donc ni `docs/` ni `scripts/` ne sont reformatés et aucune phrase exigée ne peut être cassée par Prettier. Cette exécution vérifie seulement qu'aucun workspace n'a bougé.

- [ ] **Step 5: Commit**

```bash
git add CLAUDE.md docs/CDC.md scripts/check-docs.ts
git commit -m "docs: wire the documentation base into CLAUDE.md and mark the CDC as an archive

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

## Self-Review

**1. Couverture de la spec.**

| Section de la spec | Tâche |
|---|---|
| §1 intention, décisions, hypothèses, état du dépôt | portées par les Global Constraints et réparties dans les tâches 2 à 5 |
| §2 jeu des sept documents + règle anti-dérive | tâches 2 à 8, règle anti-dérive en tâche 9 |
| §3.1 découpage des packages | tâche 5 (`## Découpage des packages`) |
| §3.2 module de droits | tâche 5 (`## Module de droits`), matrice en tâche 2 |
| §3.3 les cinq décisions de modélisation | tâche 4 (`## Invariants métier`, `## Tables`) |
| §3.4 conventions communes | tâche 4 (`## Conventions communes`) |
| §3.5 rendu PDF | tâche 5 (décisions, `renderToPdf()`) |
| §3.6 document de modèle | tâche 4 (`## Le document de modèle`) |
| §3.7 architecture d'édition du Studio | tâche 3 (`## Studio`) + tâche 7 (phase 10) |
| §3.8 stockage de fichiers | tâche 5 (`## Stockage de fichiers`) |
| §3.9 email transactionnel | tâche 5 (`## Email transactionnel`) |
| §3.10 conformité | tâche 2 (exigences transverses) + tâche 7 (phase 9) |
| §3.11 vitrine minimale | tâche 2 (lot 07) + tâche 3 (surfaces publiques) + tâche 4 (`publicProfile`) |
| §3.12 exploitation | tâche 5 (`## Exploitation`) |
| §3.13 analyse d'offre | tâche 5 (`## Analyse d'offre`) |
| §3.14 préparation LLM / RAG | tâche 5 (`## Frontière pour le petit modèle et le RAG`) |
| §4 forme du plan, onze phases, jalon | tâche 7 |
| §4.1 `STATE.md` | tâche 8 |
| §5 câblage dans `CLAUDE.md` | tâche 9 |
| §6 hors périmètre | Global Constraints |

Aucun trou.

**2. Placeholders.** Aucun « TBD », aucun « implémenter plus tard », aucun « similaire à la tâche N ». Le code du vérificateur est écrit en entier à la tâche 1 ; chaque tâche suivante donne son bloc `DocRule` littéral. Les documents en prose reçoivent leur squelette de titres exact plus la substance obligatoire de chaque section — c'est ce qu'un rédacteur sans contexte a besoin de savoir, et le vérificateur refuse le texte qui s'en écarte.

**3. Cohérence des types.** `DocRule` est défini une fois (tâche 1) et ses cinq champs sont fournis dans chaque entrée ajoutée (tâches 2 à 9) — y compris `forbidden: []` quand la liste est vide, parce que le champ n'est pas optionnel. Les noms traversant les tâches sont identiques partout : `can(user, action)`, `remaining(user, quota)`, `entitledProcedure(action)`, `renderToPdf()`, `analyze(offer, resume)`, `packages/render`, `packages/api/src/entitlement/`, les onze tables, `Phase N · tâche N.M`.

**4. Review Focus.** Les cinq classes listées en tête ont chacune leur règle : `linksResolve`, `pathsMarkedToCreate`, `noTokenLiterals` (tâche 1, génériques) ; existence des sept fichiers et liens de `CLAUDE.md` (tâche 9) ; `noForwardLooking` sur `STATE.md` (tâche 8).
