# Socle documentaire Aliko — design

**Date :** 2026-10-10
**Statut :** validé en conversation, à exécuter via un plan d'implémentation.

---

## 1. Intention

Produire le socle documentaire que tout agent (ou développeur) lit avant d'écrire du code dans ce dépôt, afin que l'implémentation des lots 01→06 soit déterminée par écrit plutôt que réinventée à chaque session.

**Succès :** un agent ouvre `CLAUDE.md`, suit les liens de la section Documentation, et sait quoi construire, dans quel ordre, avec quel schéma de données et quelles règles visuelles — sans relire le cahier des charges ni interroger l'utilisateur.

Ce n'est pas un livrable client. C'est de la documentation interne de cadrage.

### Décisions prises par l'utilisateur

| Sujet | Décision |
|---|---|
| Périmètre v1 | Lots **01→06** du CDC. Lots 07→13 documentés comme post-v1, non planifiés en détail. |
| Charte graphique | Pointeur vers `DESIGN.md` + charte de marque. Aucun token dupliqué. |
| Couche serveur | **tRPC seul.** `next-safe-action` écarté. |
| Moteur PDF | Composants React → HTML/print-CSS A4 → **Chromium headless**. |
| Moteur d'analyse d'offre | **LLM (Claude) via AI SDK**, sortie structurée validée par Zod. |

### Hypothèses explicites (à corriger si fausses)

- Paiement Pro via **Stripe**.
- **Français** langue unique d'interface en v1.
- `apps/tanstack-start` et `apps/expo` restent présents dans le dépôt mais **hors périmètre** ; ils ne sont pas supprimés.
- **Pas de test runner** installé. Il n'y en a aucun aujourd'hui et l'utilisateur n'en a pas demandé. Les barrières automatiques sont `bun run typecheck`, `bun run lint`, `bun run lint:ws`, `bun run format`. Les critères de fin de phase sont formulés en résultats observables, pas en « les tests passent ».

### État réel du dépôt au moment de l'écriture

Ces constats justifient plusieurs choix ci-dessous :

- `docs/` ne contient que `CDC.md`. Les `docs/specs/01` à `13` et `docs/design/` que le CDC cite **n'existent pas** dans ce dépôt — ils appartenaient au projet v1 `../aliko-cv`, écarté par décision de l'utilisateur (voir `PRODUCT.md`).
- Le schéma de base contient `Post` et les tables Better Auth. **Aucune table métier.** Les domaines listés au §4 du CDC (`resume`, `jobApplication`, `coverLetter`…) décrivent la v1 écartée. `BackendSchema.md` est donc une **conception neuve**, pas la documentation d'un existant.
- `DESIGN.md` (317 lignes) et `.impeccable/design.json` constituent déjà la charte visuelle : tokens de couleur, échelle typographique, rayons, espacement, règles de motion.
- Le CDC écrit `apps/web` ; l'application réelle est `apps/nextjs`.
- `AGENTS.md` ne contient qu'un bloc `turborepo-agent-rules` **géré automatiquement par `turbo`**, réécrit à chaque invocation qualifiante. Y écrire se fait écraser.

---

## 2. Jeu de documents

Six fichiers dans `docs/`, une responsabilité chacun, sans recouvrement.

| Fichier | Répond à | Ne contient jamais |
|---|---|---|
| `docs/PRD.md` | Quoi, et pour qui | Aucune technologie, aucun nom de table |
| `docs/TRD.md` | Comment, et pourquoi pas autrement | Pas de user story, pas de SQL |
| `docs/AppFlow.md` | Quels écrans, quels états, quelles transitions | Pas de composant, pas de schéma |
| `docs/CharteGraphique.md` | Quelle marque, quel ton | Aucun token redupliqué depuis `DESIGN.md` |
| `docs/BackendSchema.md` | Quelles données, quelles relations | Aucune considération d'interface |
| `docs/ImplementationPlan.md` | Dans quel ordre, et fini quand | Aucune re-spécification du quoi |

Chaque document déclare en tête **sa source de vérité** et **ce qu'il ne couvre pas**.

### Règle anti-dérive

`docs/CDC.md` reste l'archive d'origine. Il est marqué « point de départ, non contraignant », ce que `PRODUCT.md` affirme déjà. **En cas de conflit entre le CDC et le PRD, le PRD fait foi.** Cette phrase figure dans `CLAUDE.md` et en tête du PRD.

De même : `DESIGN.md` est la source unique des tokens visuels. `CharteGraphique.md` y renvoie et ne recopie aucune valeur.

### Contenu attendu par document

**`PRD.md`** — audience et problème (repris de `PRODUCT.md`, sans le recopier). Pour chacun des lots 01→06 : objectif, user stories, critères d'acceptation observables. Matrice complète des droits Gratuit / Pro. Exigences transverses (accessibilité, responsive, états, langue, confidentialité). Lots 07→13 listés avec leurs dépendances et la mention « post-v1 ». Hors périmètre v1 explicite.

**`TRD.md`** — pour chaque décision actée : le choix, l'alternative écartée, et la raison. Découpage des packages. Flux de données. Contrat du module de droits. Stratégie d'erreur et de chargement. Sécurité (Better Auth, cascade RGPD, secrets). Coût et mise en cache des appels LLM. Ce qui reste non tranché.

**`AppFlow.md`** — carte des routes sous `apps/nextjs/src/app/(app)/*` et `(auth)/*`. Par écran : but, données lues, actions, et les quatre états (squelette, vide, erreur avec « Réessayer », succès). Transitions entre écrans, dont les enchaînements du lot 05 (« Créer une version pour Acme », « Écrire la lettre »). Navigation desktop et mobile.

**`CharteGraphique.md`** — ce que `DESIGN.md` ne couvre pas : wordmark et logo, ton de voix français, règles d'usage de la marque, inventaire d'assets, do/don't visuels. En tête, un renvoi explicite vers `DESIGN.md` et `tooling/tailwind/theme.css` comme seules sources des tokens.

**`BackendSchema.md`** — tables Drizzle avec colonnes, types, nullabilité, index. Relations et règles de cascade. Invariants métier. Stratégie de migration. Les cinq décisions de modélisation détaillées en §3.

**`ImplementationPlan.md`** — phases, tâches numérotées, fichiers touchés, dépendances, et critère de fin vérifiable par phase. Détaillé en §4.

---

## 3. Architecture

### 3.1 Découpage des packages

- **`packages/db`** — tout le schéma métier. `src/schema.ts` éclate en `src/schema/{resume,application,letter,billing,index}.ts`, re-exportés par l'index. `Post` est supprimé.
- **`packages/validators`** — schémas Zod par domaine, partagés client et serveur. Source unique des formulaires React Hook Form et des entrées tRPC.
- **`packages/api`** — un router par domaine : `resume`, `resumeVersion`, `application`, `letter`, `entitlement`, `billing`, `onboarding`. `post.ts` est supprimé.
- **`packages/api/src/entitlement/`** — le module de droits. Ce n'est pas un router mais une bibliothèque appelée en middleware tRPC. Deux fonctions publiques : `can(user, action)` et `remaining(user, quota)`. Elle expose `entitledProcedure(action)`, qui compose `protectedProcedure`.
- **`packages/render`** — **nouveau package.** Composants React A4 des trois modèles de base, print-CSS, et `renderToPdf()` sur Chromium headless. Importé à la fois par l'aperçu écran et par la route d'export PDF.
- **`packages/ui`** — inchangé. Composants shadcn/ui uniquement, un export par sous-chemin.

### 3.2 Le module de droits

Le CDC exige que **tout écran qui limite une action passe par le module de droits, jamais par une règle locale**. `entitledProcedure(action)` rend cette exigence structurelle : une route protégée qui oublie son quota ne compile pas comme route soumise à quota, parce que le quota est dans la procédure, pas dans le corps du résolveur.

**Fin d'abonnement :** rien n'est supprimé ; le surplus passe en lecture seule. `can()` distingue donc `create` de `read` et `update`. L'interface lit un état « au-delà du quota » et non « bloqué », et propose toujours une sortie « Plus tard ».

### 3.3 Modèle de données — les cinq décisions qui comptent

**1. CV principal et version — une table, un parent.**
Une seule table `resume`, avec `kind: 'master' | 'version'` et `parentResumeId` nullable. Une version référence son parent et sa candidature. Le contenu est **copié** à la création, jamais référencé. C'est ce qui garantit l'invariant produit : modifier une version n'altère jamais le CV principal. La fonction « mettre à jour depuis le principal par sections choisies » est une copie partielle explicite déclenchée par l'utilisateur, pas un lien vivant.

*Alternative écartée :* version = référence + diff. Plus compacte, mais l'invariant devient une propriété du code de résolution plutôt qu'une propriété des données, et toute lecture doit reconstruire le document.

**2. Contenu du CV — relationnel pour la structure, JSON pour les champs.**
`resumeSection` (type, ordre, visible) et `resumeEntry` (données en `jsonb`, validé par un schéma Zod propre au type de section). L'ordre et la visibilité restent interrogeables en SQL — ils pilotent le glisser-déposer et le masquage. Les champs, qui varient par type de section, vivent en JSON.

*Alternative écartée :* une table typée par type de section. Huit tables quasi identiques, et chaque nouveau type de section devient une migration.

**3. La candidature est l'objet central.**
`application` porte l'offre brute, les champs extraits (poste, entreprise, lieu, contrat), le statut, le `resumeId` de la version utilisée et le `coverLetterId`.
Le résultat de vérification vit dans `applicationCheck`, table séparée et horodatée, donc rejouable et historisable. Elle est **mise en cache par empreinte (offre + version de CV)** : relancer une vérification sur un contenu inchangé ne déclenche pas d'appel LLM facturé.

**4. Lettres — deux tables, pas un drapeau.**
`letterTemplate` (texte réutilisable à variables `{entreprise}`, `{poste}`) et `letter` (liée à une candidature, variables résolues). Leurs contraintes diffèrent : une lettre exige une candidature, un modèle l'interdit. Un drapeau sur une table unique rendrait ces contraintes non exprimables en base.

**5. Quotas — comptés sur le réel.**
`subscription` porte l'état Stripe. Les quotas se calculent par `count(*)` sur les tables concernées. Seule exception : les vérifications d'offre mensuelles, qui ont besoin d'une fenêtre temporelle et obtiennent un compteur dédié `usageCounter`. Aucun compteur dénormalisé ailleurs — un compteur dérivé du réel ne peut pas diverger du réel.

### 3.4 Conventions communes

Identifiants `uuid` v7. `createdAt` et `updatedAt` partout. `userId` indexé. **Cascade delete depuis `user`** sur toutes les tables métier : l'exigence RGPD « suppression complète du compte » devient mécanique plutôt que procédurale.

### 3.5 Rendu PDF

L'aperçu écran et le PDF sont rendus par **le même code** dans `packages/render`. La fidélité écran → PDF, posée comme contrainte d'usage par `PRODUCT.md`, est ainsi obtenue par construction et non par vigilance. Chemin de migration net : lorsque le Studio (lot 09) arrivera, il produira un document de modèle que ce même moteur consommera.

*Alternative écartée :* `@react-pdf/renderer`. Pas de navigateur à héberger, mais l'aperçu web et le PDF deviennent deux implantations du même modèle, qui divergent.

### 3.6 Analyse d'offre

Extraction des champs, score sur 100 et trois actions concrètes passent par un appel LLM (Claude via AI SDK) à **sortie structurée validée par Zod**. Le TRD fixe trois garde-fous : coût par appel, cache par empreinte (§3.3-3), et quota gratuit de 3 vérifications par mois appliqué par le module de droits.

La même mécanique de sortie structurée sera réutilisée par le lot 08 (mises à jour en langage naturel), ce qui justifie de la poser proprement dès maintenant.

---

## 4. Plan d'implémentation — forme

Sept phases. Chacune est livrable et vérifiable seule, et dépend uniquement des précédentes.

| Phase | Contenu | Critère de fin |
|---|---|---|
| **0 — Nettoyage** | Supprimer `Post` (schéma, router, page de démo). Éclater `db/src/schema/`. Créer `packages/render` et `packages/api/src/entitlement/`. | `bun run typecheck`, `lint`, `lint:ws` verts ; l'application démarre sans page de démo. |
| **1 — Coque (lot 01)** | Barre latérale desktop, barre basse mobile, thème clair/sombre, états globaux réutilisables : squelette, erreur pleine page, erreur en ligne, toast de succès avec « Annuler ». | Les routes de navigation existent et naviguent ; chaque état global est rendable en isolation. |
| **2 — Droits (lot 02)** | `can()` / `remaining()`, `entitledProcedure`, Stripe checkout et webhook, écrans comparatif, abonnement, factures. | Un compte gratuit rencontre chaque quota avec une explication et une sortie « Plus tard ». |
| **3 — CV (lot 03)** | `resume` / `resumeSection` / `resumeEntry`, éditeur avec aperçu direct, versions, `packages/render`, export PDF. | Un CV est créé, dupliqué en version, exporté en PDF fidèle à l'aperçu. |
| **4 — Accueil et import (lot 04)** | Accueil adaptatif en 4 étapes, import LinkedIn en 3 étapes avec reprise asynchrone et rappel J+1, écran de vérification. | Un ZIP LinkedIn devient un CV ; le parcours survit à une interruption de 24 h. |
| **5 — Candidatures (lot 05)** | `application`, extraction et score LLM avec cache, statuts en liste et en tableau, espace candidature. | Offre collée → score → version créée → statut suivi. |
| **6 — Lettres (lot 06)** | `letterTemplate` / `letter`, variables en pilules, PDF via `packages/render`. | Lettre générée depuis un modèle, variables résolues, PDF cohérent avec le CV. |

Chaque phase se décompose en tâches numérotées précisant les fichiers touchés, les dépendances et un critère de fin **observable** — à la commande ou à l'écran. Pas d'estimation en jours : elle n'a pas été demandée et vieillit mal.

---

## 5. Câblage dans `CLAUDE.md`

Une section `## Documentation` est insérée **après `## Overview` et avant `## Commands`**. Elle contient :

- un lien et une ligne de description par document ;
- l'ordre de lecture conseillé : `PRD → AppFlow → BackendSchema → TRD → ImplementationPlan` ;
- la règle de préséance : **le PRD fait foi contre le CDC**.

`AGENTS.md` n'est pas modifié : son contenu est un bloc géré par `turbo` et réécrit automatiquement.

---

## 6. Hors périmètre de ce travail

- Écrire le code des lots 01→06. Ce travail produit six documents, rien d'autre.
- Documenter en détail les lots 07→13 ; ils sont listés avec leurs dépendances, pas spécifiés.
- Modifier `DESIGN.md`, `PRODUCT.md` ou `.impeccable/*`.
- Supprimer `apps/tanstack-start` et `apps/expo`.
- Installer un test runner.
