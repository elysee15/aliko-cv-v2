# Socle documentaire Aliko — design

**Date :** 2026-10-10
**Statut :** validé en conversation, à exécuter via un plan d'implémentation.

---

## 1. Intention

Produire le socle documentaire que tout agent (ou développeur) lit avant d'écrire du code dans ce dépôt, afin que l'implémentation du périmètre v1 (lots 01→06, 09, 07 restreint, 13 partiel) soit déterminée par écrit plutôt que réinventée à chaque session.

**Succès :** un agent ouvre `CLAUDE.md`, suit les liens de la section Documentation, et sait quoi construire, dans quel ordre, avec quel schéma de données et quelles règles visuelles — sans relire le cahier des charges ni interroger l'utilisateur.

Ce n'est pas un livrable client. C'est de la documentation interne de cadrage.

### Décisions prises par l'utilisateur

| Sujet | Décision |
|---|---|
| Périmètre v1 | Lots **01→06 et 09 (Studio)** du CDC, plus **07 en version minimale** (page publique en lecture seule) et **13 en version partielle** (Compte, Mes données). Lots 08, 10, 11, 12 et l'onglet Développeurs documentés comme post-v1, non planifiés en détail. |
| Charte graphique | Pointeur vers `DESIGN.md` + charte de marque. Aucun token dupliqué. |
| Couche serveur | **tRPC seul.** `next-safe-action` écarté. |
| Moteur PDF | Composants React → HTML/print-CSS A4 → **Chromium headless**, pilotés par un **document de modèle** (données). |
| Moteur d'analyse d'offre | **Heuristique déterministe.** Aucun LLM dans la v1 : ni extraction, ni score, ni rédaction. |
| Studio (lot 09) | **Dans la v1.** Éditeur plein écran, modèles et blocs liés aux champs du CV. |
| Stockage de fichiers | **Supabase Storage**, via `packages/supabase` déjà présent. |
| Email transactionnel | **Resend**, via `packages/email` déjà présent. |
| Migrations | **`drizzle-kit generate` versionné en SQL**, commité. `db:push` reste réservé au développement local. |
| Conformité | Export et suppression de compte (RGPD) et bandeau cookies **dans la v1**, en barrière de mise en ligne. |
| Vitrine | **Version minimale** : page publique en lecture seule sur identifiant généré. Réglages fins, projets et identifiant choisi restent post-v1. |
| Mémoire entre sessions | **`docs/STATE.md`**, septième document : lu en premier, écrit en dernier. |
| Petit LLM et RAG | **Post-v1**, mais la v1 pose la frontière d'interface et conserve les données à indexer. |
| Jalon livrable | **Fin de phase 9** : le parcours « CV → export → candidature » est complet et légal avant d'engager le Studio. |
| Accueil guidé | **3 étapes**, pas 4 : l'étape « Mettre à jour par message » disparaît, son lot (08) étant hors v1. |

### Hypothèses explicites (à corriger si fausses)

- Paiement Pro via **Stripe**.
- **Français** langue unique d'interface en v1.
- `apps/tanstack-start` et `apps/expo` restent présents dans le dépôt mais **hors périmètre** ; ils ne sont pas supprimés.
- Le **Studio v1 publie pour soi**. La galerie communautaire, la page auteur et la file de modération (lot 10) restent post-v1 : le modèle de données prévoit la visibilité `private | published`, mais aucun parcours de publication publique n'est construit.
- Le Studio v1 **n'importe pas de polices**. La typographie des modèles se choisit dans la liste de `DESIGN.md`. L'import de police est une fonction Pro listée au CDC, reportée faute de pipeline de licence et d'embarquement PDF.
- **Pas de test runner** installé. Il n'y en a aucun aujourd'hui et l'utilisateur n'en a pas demandé. Les barrières automatiques sont `bun run typecheck`, `bun run lint`, `bun run lint:ws`, `bun run format`. Les critères de fin de phase sont formulés en résultats observables, pas en « les tests passent ».

### État réel du dépôt au moment de l'écriture

Ces constats justifient plusieurs choix ci-dessous :

- `docs/` ne contient que `CDC.md`. Les `docs/specs/01` à `13` et `docs/design/` que le CDC cite **n'existent pas** dans ce dépôt — ils appartenaient au projet v1 `../aliko-cv`, écarté par décision de l'utilisateur (voir `PRODUCT.md`).
- Le schéma de base contient `Post` et les tables Better Auth. **Aucune table métier.** Les domaines listés au §4 du CDC (`resume`, `jobApplication`, `coverLetter`…) décrivent la v1 écartée. `BackendSchema.md` est donc une **conception neuve**, pas la documentation d'un existant.
- `DESIGN.md` (317 lignes) et `.impeccable/design.json` constituent déjà la charte visuelle : tokens de couleur, échelle typographique, rayons, espacement, règles de motion.
- Le CDC écrit `apps/web` ; l'application réelle est `apps/nextjs`.
- **`packages/email` existe déjà** : Resend câblé, avec les gabarits `reset-password` et `verify-email`. L'envoi transactionnel n'est donc pas à bâtir, seulement à étendre.
- **`packages/supabase` existe déjà** : clients navigateur et serveur. Il n'est utilisé par rien aujourd'hui et devient le support du **stockage de fichiers**.
- Le dépôt n'a que `bun run db:push`, interactif et destructif. **Il n'existe aucune migration versionnée**, ce qui interdit un déploiement répétable.
- Les pages légales `(legal)/confidentialite` et `(legal)/conditions` existent déjà en coquilles.
- `AGENTS.md` ne contient qu'un bloc `turborepo-agent-rules` **géré automatiquement par `turbo`**, réécrit à chaque invocation qualifiante. Y écrire se fait écraser.

---

## 2. Jeu de documents

Sept fichiers dans `docs/`, une responsabilité chacun, sans recouvrement. Six sont stables ; le septième, `STATE.md`, est le seul qui change à chaque session.

| Fichier | Répond à | Ne contient jamais |
|---|---|---|
| `docs/PRD.md` | Quoi, et pour qui | Aucune technologie, aucun nom de table |
| `docs/TRD.md` | Comment, et pourquoi pas autrement | Pas de user story, pas de SQL |
| `docs/AppFlow.md` | Quels écrans, quels états, quelles transitions | Pas de composant, pas de schéma |
| `docs/CharteGraphique.md` | Quelle marque, quel ton | Aucun token redupliqué depuis `DESIGN.md` |
| `docs/BackendSchema.md` | Quelles données, quelles relations | Aucune considération d'interface |
| `docs/ImplementationPlan.md` | Dans quel ordre, et fini quand | Aucune re-spécification du quoi |
| `docs/STATE.md` | Où on en est **réellement** | Rien de prévisionnel : ce qui n'est pas fait n'y est pas décrit |

Chaque document déclare en tête **sa source de vérité** et **ce qu'il ne couvre pas**.

### Règle anti-dérive

`docs/CDC.md` reste l'archive d'origine. Il est marqué « point de départ, non contraignant », ce que `PRODUCT.md` affirme déjà. **En cas de conflit entre le CDC et le PRD, le PRD fait foi.** Cette phrase figure dans `CLAUDE.md` et en tête du PRD.

De même : `DESIGN.md` est la source unique des tokens visuels. `CharteGraphique.md` y renvoie et ne recopie aucune valeur.

### Contenu attendu par document

**`PRD.md`** — audience et problème (repris de `PRODUCT.md`, sans le recopier). Pour chacun des lots 01→06, 09, 07 restreint et 13 partiel : objectif, user stories, critères d'acceptation observables. Le lot 09 couvre la seconde audience, les **créateurs de modèles**, jusqu'ici secondaire dans `PRODUCT.md` : le PRD l'acte comme audience v1. Matrice complète des droits Gratuit / Pro, Studio compris (1 modèle personnel et blocs gratuits en Gratuit, illimité en Pro). Exigences transverses (accessibilité, responsive, états, langue, confidentialité). Lots 08, 10, 11, 12, le reste du 07 et l'onglet Développeurs listés avec leurs dépendances et la mention « post-v1 ». Hors périmètre v1 explicite.

**`TRD.md`** — pour chaque décision actée : le choix, l'alternative écartée, et la raison. Découpage des packages. Flux de données. Contrat du module de droits. Stratégie d'erreur et de chargement. Sécurité (Better Auth, cascade RGPD, secrets). Stockage de fichiers et email transactionnel. Exploitation : migrations versionnées, hébergement du rendu PDF, limitation de débit, observabilité. Règles de l'analyse d'offre heuristique. Ce qui reste non tranché.

**`AppFlow.md`** — carte des routes sous `apps/nextjs/src/app/(app)/*` et `(auth)/*`, plus le groupe **`(studio)/studio/[templateId]`** qui vit hors de la coque applicative : plein écran, sans barre latérale ni barre basse. Par écran : but, données lues, actions, et les quatre états (squelette, vide, erreur avec « Réessayer », succès). Transitions entre écrans, dont les enchaînements du lot 05 (« Créer une version pour Acme », « Écrire la lettre ») et l'aller-retour « Mes modèles → Studio → appliquer à un CV ». S'y ajoutent les sous-écrans **Paramètres › Compte** et **Paramètres › Mes données**, et la page publique **`/<identifiant>`**, qui vit hors de toute coque et hors authentification. Navigation desktop et mobile. Le Studio est **desktop seulement** ; sur mobile, la route affiche un renvoi explicite plutôt qu'une mise en page dégradée.

**`CharteGraphique.md`** — ce que `DESIGN.md` ne couvre pas : wordmark et logo, ton de voix français, règles d'usage de la marque, inventaire d'assets, do/don't visuels. En tête, un renvoi explicite vers `DESIGN.md` et `tooling/tailwind/theme.css` comme seules sources des tokens.

**`BackendSchema.md`** — tables Drizzle avec colonnes, types, nullabilité, index. Relations et règles de cascade. Invariants métier. Stratégie de migration. Les cinq décisions de modélisation détaillées en §3.3, plus le format du document de modèle et son versionnement (§3.6).

**`ImplementationPlan.md`** — phases, tâches numérotées, fichiers touchés, dépendances, et critère de fin vérifiable par phase. Détaillé en §4.

**`STATE.md`** — la mémoire entre sessions. Détaillé en §4.1.

---

## 3. Architecture

### 3.1 Découpage des packages

- **`packages/db`** — tout le schéma métier. `src/schema.ts` éclate en `src/schema/{resume,application,letter,template,billing,index}.ts`, re-exportés par l'index. `Post` est supprimé.
- **`packages/validators`** — schémas Zod par domaine, partagés client et serveur. Source unique des formulaires React Hook Form et des entrées tRPC.
- **`packages/api`** — un router par domaine : `resume`, `resumeVersion`, `application`, `letter`, `template`, `entitlement`, `billing`, `onboarding`. `post.ts` est supprimé.
- **`packages/api/src/entitlement/`** — le module de droits. Ce n'est pas un router mais une bibliothèque appelée en middleware tRPC. Deux fonctions publiques : `can(user, action)` et `remaining(user, quota)`. Elle expose `entitledProcedure(action)`, qui compose `protectedProcedure`.
- **`packages/render`** — **nouveau package.** Le moteur de rendu : schéma Zod du **document de modèle**, interpréteur `document + données de CV → React → HTML/print-CSS A4`, et `renderToPdf()` sur Chromium headless. Importé par l'aperçu écran, par la route d'export PDF et par le canevas du Studio. Les trois modèles de base sont des **documents de modèle livrés en données**, pas des composants écrits à la main.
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
Le résultat de vérification vit dans `applicationCheck`, table séparée et horodatée, donc rejouable et historisable. Le calcul étant déterministe (§3.13), la table sert à **historiser** : on voit le score d'avant et d'après correction, ce qui donne sa valeur à l'enchaînement « Corriger ».

**4. Lettres — deux tables, pas un drapeau.**
`letterTemplate` (texte réutilisable à variables `{entreprise}`, `{poste}`) et `letter` (liée à une candidature, variables résolues). Leurs contraintes diffèrent : une lettre exige une candidature, un modèle l'interdit. Un drapeau sur une table unique rendrait ces contraintes non exprimables en base.

**5. Quotas — comptés sur le réel.**
`subscription` porte l'état Stripe. **Tous** les quotas se calculent par `count(*)` sur les tables concernées. Aucun compteur dénormalisé, aucune fenêtre temporelle — un compteur dérivé du réel ne peut pas diverger du réel.

Le CDC prévoyait un quota mensuel de vérifications d'offre, qui aurait exigé un compteur fenêtré. Il tombe avec l'abandon du LLM (§3.13) : une vérification ne coûte plus rien, donc ne se rationne plus.

### 3.4 Conventions communes

Identifiants `uuid` v7. `createdAt` et `updatedAt` partout. `userId` indexé. **Cascade delete depuis `user`** sur toutes les tables métier : l'exigence RGPD « suppression complète du compte » devient mécanique plutôt que procédurale.

### 3.5 Rendu PDF

L'aperçu écran, le canevas du Studio et le PDF sont rendus par **le même interpréteur** dans `packages/render`. La fidélité écran → PDF, posée comme contrainte d'usage par `PRODUCT.md`, est obtenue par construction et non par vigilance.

Le Studio entrant en v1, le moteur est **piloté par les données dès le premier jour** : il ne consomme pas des composants React écrits à la main mais un **document de modèle** (voir §3.6). Les trois modèles de base sont les trois premiers documents de modèle, et servent de test du format.

*Alternative écartée :* `@react-pdf/renderer`. Pas de navigateur à héberger, mais l'aperçu web et le PDF deviennent deux implantations du même modèle, qui divergent.

*Alternative écartée :* modèles de base en composants React codés en dur, format de document introduit plus tard avec le Studio. C'était le plan tant que le lot 09 était post-v1 ; avec le Studio en v1, cela revient à écrire deux fois le moteur.

### 3.6 Le document de modèle

C'est la pièce centrale du Studio, et le seul contrat entre l'éditeur et le moteur de rendu.

Un document de modèle est un **arbre de nœuds sérialisé en `jsonb`**, validé par un schéma Zod versionné dans `packages/render`. Quatre familles de nœuds :

- **conteneur** — pile, grille, colonnes ; porte disposition, espacement, fond, bordure ;
- **texte lié** — affiche un **champ du CV** désigné par un chemin (`header.title`, `experience[].company`), jamais une chaîne saisie à la main. C'est l'invariant produit du CDC : un modèle ne contient pas de contenu ;
- **répéteur** — itère sur une collection du CV (`experience`, `education`) et rend ses enfants une fois par élément ;
- **décor** — filet, espace, image statique. Seule famille autorisée à porter du contenu propre, parce qu'elle n'en porte aucun qui soit personnel.

Le document porte en plus ses **styles globaux** : accent, polices, échelle de tailles, espacement de base.

**Pourquoi un arbre en `jsonb` et non des tables de nœuds :** un modèle se lit et s'écrit toujours en entier, jamais nœud par nœud. Le relationnel n'achèterait ici que des jointures.

**Versionnement du format.** Le document porte un numéro de version de schéma. Le moteur sait lire les versions antérieures et migre à la lecture. Sans cela, le premier changement de format casse les modèles déjà enregistrés par les utilisateurs — c'est irrattrapable une fois des modèles dans la nature.

**Chemins de champ invalides.** Un modèle peut désigner un champ qu'un CV donné ne remplit pas. Le rendu ne casse jamais : le nœud se retire, et son conteneur se recompose. L'éditeur, lui, signale le chemin inconnu.

**Tables :** `template` (propriétaire, nom, document `jsonb`, version de schéma, visibilité `private | published`, score ATS calculé) et `templateBlock` (bloc réutilisable : même structure, portée utilisateur ou catalogue Aliko).

### 3.7 Studio — architecture d'édition

Route `(studio)/studio/[templateId]`, hors de la coque applicative, **desktop seulement**. Trois panneaux : Ajouter / Calques à gauche, page A4 au centre, Style à droite.

- **État d'édition local.** Le document vit dans un store client ; l'enregistrement est périodique et à la pause de frappe, comme l'éditeur de CV. Pas de collaboration temps réel — c'est le lot 11, hors v1.
- **Annuler / Rétablir** par pile d'états du document. Le document étant une valeur unique, une pile d'instantanés suffit ; pas de système de commandes inversibles.
- **Le canevas est le moteur de rendu**, pas une seconde implantation. La sélection et les poignées sont une couche superposée qui lit les rectangles des nœuds rendus. C'est ce qui garantit que l'aperçu est exact.
- **Trois jeux d'aperçu** : données d'exemple, mon CV principal, contenu long (test de débordement). Le troisième existe pour rendre visibles les débordements avant publication, pas pour faire joli.
- **Panneau Lisibilité robots (ATS)** : règles déterministes sur l'arbre du document — ordre de lecture, absence de texte en image, hiérarchie des titres, colonnes multiples pénalisées. Le score doit être reproductible et explicable.
- **Droits** : `can(user, 'template.create')` — 1 modèle personnel en Gratuit, illimité en Pro ; les blocs du catalogue portent une marque `free | pro` lue par le même module.

### 3.8 Stockage de fichiers

**Supabase Storage**, via `packages/supabase`. Trois usages en v1 : photo de profil du CV, images de décor des modèles, et dépôt temporaire du ZIP LinkedIn.

- **Compartiments séparés** : `avatars` et `template-assets` sont lus publiquement (ils finissent dans un PDF ou une page publique) ; `imports` est strictement privé et **purgé après traitement** — un export LinkedIn contient bien plus que ce que l'utilisateur importe, le garder serait une collecte injustifiée.
- **Envoi direct depuis le navigateur** par URL signée obtenue en tRPC. Le fichier ne transite pas par une fonction serveur : c'est la limite de taille de requête qui l'impose, pas une préférence.
- **Le chemin de stockage est préfixé par `userId`**, et la suppression de compte purge le préfixe. Sans cela, la cascade SQL laisse des fichiers orphelins et la suppression RGPD est incomplète.

### 3.9 Email transactionnel

**Resend**, via `packages/email` (déjà câblé). Envois v1 : réinitialisation et vérification d'adresse (gabarits existants), **rappel J+1 d'import LinkedIn** (exigé par le lot 04), confirmation d'abonnement et reçus (lot 02), confirmation de suppression de compte.

Le rappel J+1 est le seul envoi **différé**. Il suppose un déclencheur planifié ; le TRD tranche entre un cron d'hébergeur et une file, et retient le plus simple qui survive à un redéploiement.

Tout gabarit hérite de `packages/email/src/theme.ts`, qui suit `DESIGN.md` — un email hors charte est un email qui fait douter de l'expéditeur.

### 3.10 Conformité et données personnelles

**Barrière de mise en ligne, pas une finition.**

- **Export de toutes les données** : archive JSON de tout ce qui appartient à l'utilisateur, générée à la demande, incluant les fichiers stockés.
- **Suppression de compte** : confirmée par saisie de l'adresse email. S'appuie sur la cascade SQL (§3.4) et sur la purge du préfixe de stockage (§3.8). L'écran annonce ce qui est révoqué avant de confirmer.
- **Bandeau de consentement cookies** : exigé par le CDC. En v1, le produit n'a aucun traceur publicitaire ; le bandeau couvre la mesure d'audience, et le refus doit être aussi accessible que l'acceptation.
- **Coordonnées masquées par défaut** sur toute surface publique — règle appliquée dans la vitrine (§3.11), jamais laissée au réglage par défaut d'un formulaire.

### 3.11 Vitrine minimale (lot 07 restreint)

Page publique `/<identifiant>` en lecture seule, rendue par le même moteur que le PDF (§3.5).

En v1 : identifiant **généré**, basée sur un CV principal, interrupteur en ligne / hors ligne, **email et téléphone masqués par défaut**, bouton de téléchargement PDF, compteur de vues. Hors ligne affiche « profil privé » — un état, pas une erreur.

Restent post-v1 : identifiant choisi avec contrôle d'unicité et redirection, réglages de visibilité section par section, section projets avec images, plusieurs CV principaux.

Table `publicProfile` : `userId`, `slug` unique indexé, `resumeId`, `isLive`, `viewCount`.

### 3.12 Exploitation

- **Migrations versionnées.** `drizzle-kit generate` produit du SQL commité ; la CI vérifie qu'aucun changement de schéma n'arrive sans migration. `db:push` reste cantonné au développement local.
- **Hébergement du rendu PDF.** Chromium ne tient pas dans les contraintes d'une fonction serverless ordinaire. Le TRD tranche explicitement entre un binaire allégé en fonction et un service de rendu séparé, et donne le budget mémoire et le délai d'exécution retenus. **Point non tranché à ce jour, à trancher avant la phase 3.**
- **Limitation de débit** sur les routes coûteuses — rendu PDF, import de fichier, authentification. Aucun appel à un service facturé à l'usage ne subsiste en v1, mais Chromium reste la ressource la plus chère du produit.
- **Observabilité** : erreurs serveur, et surtout **échecs de webhook Stripe**. Un webhook perdu, c'est un abonnement payé et non activé — donc file de reprise et alerte, pas seulement un journal.

### 3.13 Analyse d'offre

**Aucun LLM en v1.** Ni ici, ni ailleurs dans le produit. Tout est déterministe, exécuté sur le serveur, sans service tiers facturé à l'usage.

**Extraction des champs.** L'offre collée est analysée par motifs : le poste se lit dans les premières lignes ou après les amorces usuelles (« Poste », « Intitulé », « Nous recherchons un·e »), le contrat dans un vocabulaire fermé (CDI, CDD, stage, alternance, freelance), le lieu par liste de villes et de codes postaux français. Les champs trouvés **pré-remplissent** le formulaire ; ils sont tous modifiables, et le libellé le dit. Un champ non trouvé reste vide — jamais deviné.

**Score sur 100.** Recouvrement pondéré entre les termes de l'offre et le contenu du CV : termes du titre du poste, compétences listées, et termes récurrents du corps de l'offre. Les mots vides sont écartés, et la comparaison est insensible à la casse et aux accents.

**Trois actions.** Issues d'un jeu de règles fixes, ordonnées par gain de points : compétence présente dans l'offre et absente du CV, terme du titre du poste absent de l'en-tête, section obligatoire vide ou trop courte. Chaque action porte son gain, calculé en rejouant le score avec la correction appliquée — donc exact, pas estimé.

**Ce que ce choix coûte, assumé :** les suggestions sont plus génériques que ce qu'un modèle produirait, et le score ne comprend ni synonyme ni reformulation. « Chef de projet » et « Project manager » comptent pour deux termes distincts.

**Ce qu'il gagne :** coût nul, exécution immédiate, et **score reproductible** — relancer une vérification sur un contenu inchangé redonne exactement le même nombre. Un score qui bouge sans raison détruit la confiance, et c'est le reproche le plus courant fait à ce type de fonction. Accessoirement, la v1 produit ainsi les données dont un modèle aura besoin plus tard (§3.14).

**Conséquence sur les droits :** le quota « 3 vérifications par mois en Gratuit » du CDC perd sa justification, puisque la vérification ne coûte plus rien. Le PRD le retire de la matrice. Le `usageCounter` fenêtré (§3.3-5) disparaît avec lui, et tous les quotas se calculent alors sur le réel.

### 3.14 Préparation du petit LLM et du RAG (post-v1)

Un petit modèle auto-hébergé et un RAG indexant les données existantes sont prévus **après la v1**. La v1 reste entièrement déterministe et expédiable sans eux. Mais deux choses se préparent maintenant, parce qu'elles coûtent cher à rétrofiter.

**1. Une frontière, pas un branchement.** L'analyse d'offre est exposée comme une interface — `analyze(offer, resume) → { fields, score, actions }` — dont l'heuristique (§3.13) est la première implémentation. Le modèle en deviendra une seconde, choisie à l'exécution. Conséquence concrète : aucun appel à l'analyse, dans l'interface ou dans un router, ne connaît la méthode employée. Sans cette frontière, introduire le modèle signifierait toucher tous les appelants.

**2. Le corpus se constitue dès la v1.** Un RAG ne peut pas s'entraîner sur rien, et le dépôt n'a aujourd'hui aucune donnée. Ce que la v1 accumule naturellement et qui a de la valeur : offres collées, CV et leurs versions, scores avant et après correction, **issue réelle de chaque candidature** (entretien, offre, refus). Cette dernière est la seule donnée du produit qui dise si une correction a *marché* — c'est le signal le plus précieux, et il n'existe que si on le conserve.

Donc, dès maintenant : `applicationCheck` historise au lieu de mettre en cache (§3.3-3), les offres sont conservées en texte brut, et les transitions de statut sont **horodatées** plutôt qu'écrasées sur place. Trois décisions mineures en v1, irrattrapables rétroactivement — une donnée non collectée ne se reconstruit pas.

**Ce qui n'est pas fait en v1 :** hébergement du modèle, base vectorielle, pipeline d'indexation, évaluation de qualité, et toute question de consentement à l'entraînement sur des données personnelles. Ce dernier point devra être tranché avant la première indexation, pas après.

---

## 4. Plan d'implémentation — forme

Onze phases. Chacune est livrable et vérifiable seule, et dépend uniquement des précédentes.

| Phase | Contenu | Critère de fin |
|---|---|---|
| **0 — Nettoyage et socle d'exploitation** | Supprimer `Post` (schéma, router, page de démo). Éclater `db/src/schema/`. Créer `packages/render` et `packages/api/src/entitlement/`. Migrations versionnées + contrôle en CI. Observabilité des erreurs. Limitation de débit. Trancher l'hébergement de Chromium. | `bun run typecheck`, `lint`, `lint:ws` verts ; une migration générée s'applique sur base vide ; une erreur serveur provoquée remonte dans l'outil de suivi. |
| **1 — Coque (lot 01)** | Barre latérale desktop, barre basse mobile, thème clair/sombre, états globaux réutilisables : squelette, erreur pleine page, erreur en ligne, toast de succès avec « Annuler ». | Les routes de navigation existent et naviguent ; chaque état global est rendable en isolation. |
| **2 — Droits et facturation (lot 02)** | `can()` / `remaining()`, `entitledProcedure`, Stripe checkout et webhook avec file de reprise, écrans comparatif, abonnement, factures, emails de confirmation et reçus. | Un compte gratuit rencontre chaque quota avec une explication et une sortie « Plus tard » ; un webhook rejoué n'active pas deux fois l'abonnement. |
| **3 — Moteur de rendu (socle du lot 09)** | Schéma Zod du document de modèle, interpréteur `document + CV → HTML/print-CSS A4`, `renderToPdf()` Chromium, les 3 modèles de base écrits **en documents de modèle**, calcul ATS déterministe. | Un même document rend à l'identique à l'écran et en PDF ; les 3 modèles de base passent le test de contenu long. |
| **4 — CV (lot 03)** | `resume` / `resumeSection` / `resumeEntry`, éditeur avec aperçu direct, versions, export PDF via la phase 3, **stockage de la photo** (Supabase Storage, envoi par URL signée). | Un CV est créé avec photo, dupliqué en version, exporté en PDF fidèle à l'aperçu. |
| **5 — Accueil et import (lot 04)** | Accueil adaptatif en **3 étapes**, import LinkedIn en 3 étapes avec reprise asynchrone et **rappel J+1 par email**, écran de vérification, purge du ZIP après traitement. | Un ZIP LinkedIn devient un CV ; le parcours survit à une interruption de 24 h ; le ZIP n'est plus en stockage après import. |
| **6 — Candidatures (lot 05)** | `application`, extraction par motifs et score heuristique avec historique, statuts en liste et en tableau, espace candidature. | Offre collée → score → version créée → statut suivi ; deux vérifications d'un contenu inchangé donnent le même score. |
| **7 — Lettres (lot 06)** | `letterTemplate` / `letter`, variables en pilules, PDF via `packages/render`. | Lettre générée depuis un modèle, variables résolues, PDF cohérent avec le CV. |
| **8 — Vitrine minimale (lot 07 restreint)** | `publicProfile`, page publique `/<identifiant>` rendue par le moteur, interrupteur en ligne / hors ligne, coordonnées masquées par défaut, compteur de vues. | Un CV est publié puis retiré ; hors ligne affiche « profil privé » et non une erreur ; email et téléphone sont absents du HTML servi. |
| **9 — Paramètres et conformité (lot 13 partiel)** | Compte (photo, identité, email, mot de passe, langue, thème), Mes données (export complet, suppression de compte avec purge du stockage), bandeau cookies, pages légales remplies. | Un compte supprimé ne laisse ni ligne en base ni fichier en stockage ; l'export rouvre toutes les données de l'utilisateur. **Barrière de mise en ligne publique.** |
| — | ***Jalon livrable : produit complet, légal, expédiable.*** | |
| **10 — Studio (lot 09)** | `template` / `templateBlock`, route plein écran à trois panneaux, canevas sur le moteur de rendu, calques, panneau Style, répéteurs, annuler/rétablir, 3 jeux d'aperçu, panneau ATS, publication pour soi. | Un modèle est créé de zéro, lié aux champs d'un CV réel, et appliqué à ce CV ; le PDF obtenu est conforme au canevas. |

### Jalon livrable — fin de phase 9

**Les phases 0 à 9 forment un produit complet, légal et expédiable.** Un candidat y crée son CV, l'exporte en PDF, prépare une candidature avec sa version de CV et sa lettre, suit l'issue, partage un lien public, et peut partir avec ses données. C'est exactement le parcours « faire un CV jusqu'à l'exporter et postuler ».

Le Studio (phase 10) vient **après ce jalon**, et la décision de l'engager se prend à ce moment-là, au vu du produit réel. Il reste dans la v1, mais rien n'en dépend : si le jalon révèle autre chose de plus urgent, le Studio cède sa place sans rien casser.

Le plan matérialise ce jalon par une ligne de séparation explicite, pas par une remarque en passant.

**Pourquoi le moteur avant le CV, et le Studio en dernier.** Le moteur de rendu (phase 3) précède l'éditeur de CV parce que l'aperçu direct du lot 03 en dépend ; le construire après obligerait à écrire un aperçu jetable. L'éditeur Studio (phase 10) vient en dernier parce que rien d'autre n'en dépend : le parcours cœur — CV, candidature, lettre — est livrable et vendable sans lui, et le Studio est à lui seul la plus grosse surface de la v1.

**La phase 9 est une barrière, pas une étape parmi d'autres.** Tant qu'export et suppression de compte n'existent pas, le produit ne peut pas être ouvert au public, quel que soit l'état du reste. Le plan le dit explicitement pour qu'aucune mise en ligne ne la saute.

### 4.1 `STATE.md` — la mémoire entre sessions

Le problème qu'il règle : une session d'implémentation se termine, le contexte disparaît, et la suivante repart en reconstruisant ce qui a déjà été décidé — ou pire, en le décidant autrement.

**Contenu**, court et toujours à jour :

- **Phase en cours** et tâche en cours, désignées par leur numéro dans le plan.
- **Fait** : les phases closes, avec la date et le commit de clôture.
- **Décisions prises en route** : tout arbitrage non prévu par la spec, avec sa raison. C'est la partie qui a le plus de valeur — c'est elle qui empêche de retrancher demain ce qu'on a tranché hier.
- **Écarts au plan** : ce qui a été fait autrement que prévu, et pourquoi.
- **Pièges rencontrés** : ce qui a coûté du temps et recoûtera du temps si on l'oublie.
- **Prochaine action**, en une phrase, exécutable telle quelle.

**Protocole**, inscrit dans `CLAUDE.md` : **lire `STATE.md` en premier, l'écrire en dernier.** Chaque phase du plan se termine par la mise à jour de `STATE.md` dans le même commit que le code — séparer les deux, c'est garantir que la mémoire dérive.

**Frontière avec `ImplementationPlan.md` :** le plan dit ce qui est prévu et ne bouge quasiment pas ; `STATE.md` dit où on en est et ne fait que bouger. Ils ne se recopient pas : `STATE.md` renvoie aux numéros de tâches du plan plutôt que d'en répéter le contenu.

**Ce qu'il ne devient pas :** un journal de bord exhaustif. Une entrée qui n'aide pas la session suivante n'a rien à y faire. Git garde déjà l'histoire complète ; `STATE.md` garde ce que git ne dit pas — les raisons.

---

Chaque phase se décompose en tâches numérotées précisant les fichiers touchés, les dépendances et un critère de fin **observable** — à la commande ou à l'écran. Pas d'estimation en jours : elle n'a pas été demandée et vieillit mal.

**Toute phase se clôt par la mise à jour de `STATE.md`, dans le même commit que son dernier changement de code.** C'est une condition de fin au même titre que le critère observable.

---

## 5. Câblage dans `CLAUDE.md`

Une section `## Documentation` est insérée **après `## Overview` et avant `## Commands`**. Elle contient :

- un lien et une ligne de description par document ;
- l'ordre de lecture conseillé : `STATE → PRD → AppFlow → BackendSchema → TRD → ImplementationPlan` ;
- la règle de préséance : **le PRD fait foi contre le CDC** ;
- le protocole de mémoire : **`STATE.md` se lit en premier et s'écrit en dernier**, dans le commit de clôture de phase.

`STATE.md` ouvre l'ordre de lecture parce qu'il est le seul à dire ce qui est déjà fait : lire le plan avant lui, c'est risquer de reconstruire une phase déjà close.

`AGENTS.md` n'est pas modifié : son contenu est un bloc géré par `turbo` et réécrit automatiquement.

---

## 6. Hors périmètre de ce travail

- Écrire le code du périmètre v1. Ce travail produit sept documents, rien d'autre.
- Déployer le petit LLM et le RAG : post-v1. La v1 se contente de ne pas se fermer la porte (§3.14).
- Documenter en détail les lots 08, 10, 11, 12 et l'onglet Développeurs ; ils sont listés avec leurs dépendances, pas spécifiés.
- La galerie communautaire, la page auteur et la modération (lot 10), bien que le Studio soit en v1.
- La vitrine complète : identifiant choisi, réglages de visibilité par section, projets avec images, plusieurs CV principaux.
- Modifier `DESIGN.md`, `PRODUCT.md` ou `.impeccable/*`.
- Supprimer `apps/tanstack-start` et `apps/expo`.
- Installer un test runner.
