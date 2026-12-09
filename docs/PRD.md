# PRD — Aliko

> **Source de vérité :** ce document pour le *quoi* et le *pour qui* du périmètre v1.
> **Ne couvre pas :** aucune technologie, aucun nom de table, aucun écran. Voir `TRD.md`, `BackendSchema.md`, `AppFlow.md`.

## Préséance

`docs/CDC.md` est l'archive d'origine : point de départ, non contraignant. **En cas de conflit entre le CDC et le PRD, le PRD fait foi.**

Les écarts avec le CDC (direction visuelle, quota de vérifications, accueil en trois étapes, Studio pour soi) sont portés par les lots concernés ci-dessous.

## Audience et problème

### Audience primaire

Les candidats francophones en recherche d'emploi. Aujourd'hui, un même candidat tient son CV dans un fichier, ses lettres de motivation dans des documents éparpillés et le suivi de ses candidatures dans un tableur. Chaque nouvelle offre l'oblige à rouvrir ces trois outils, à recopier les mêmes informations et à deviner ce qu'il a déjà envoyé à qui.

Le travail du candidat est toujours le même : adapter son CV à une offre précise, écrire la lettre qui l'accompagne, envoyer, puis savoir où en est chaque candidature. Aliko réunit ces trois gestes dans un seul produit, de sorte que le candidat ne ressaisit jamais ses données et ne quitte jamais Aliko pour finir son travail.

Le succès se mesure sur un parcours : un candidat crée son CV, en dérive une version ciblée pour une offre, produit la lettre associée, envoie, puis note l'issue.

### Audience secondaire actée en v1 : les créateurs de modèles

Les **créateurs de modèles** conçoivent des gabarits de CV réutilisables. Ils sont servis dans la v1 par le Studio (lot 09). Il s'agit d'une **promotion** : `PRODUCT.md` les décrit comme une audience envisagée et non confirmée ; le présent PRD les confirme comme audience v1. Leur besoin est de composer un modèle sans jamais y saisir de contenu : le modèle est une mise en page branchée sur les champs du CV, que n'importe quel candidat peut ensuite remplir.

### Audience reportée : les relecteurs professionnels

Les relecteurs professionnels (coachs carrière qui commentent le CV d'un candidat contre rémunération) restent **post-v1**. Aucun parcours de relecture n'est construit.

### Principes qui orientent les arbitrages

1. **Un seul endroit.** Une fonction qui renverrait le candidat vers un outil externe pour finir son travail a échoué.
2. **La donnée vit, le document se dérive.** Le CV est une source de contenu ; versions, lettres, vitrine et PDF en sont des rendus, jamais des copies à entretenir à la main.
3. **Rien ne se perd, rien ne bloque sèchement.** Une limite explique et propose une sortie ; une fin d'abonnement met en lecture seule au lieu de supprimer ; une suppression offre « Annuler ».
4. **Le parcours survit à l'attente.** L'export LinkedIn peut mettre jusqu'à 24 h : le produit tient ce délai sans casser le fil.
5. **Le candidat garde la main.** Aucune automatisation n'écrit dans le CV sans qu'il l'ait validée.

## Périmètre v1

| Lot | Contenu retenu | Dépend de |
|---|---|---|
| 01 | Complet — coque applicative, thème, états globaux | – |
| 02 | Complet — deux offres, module de droits, fin d'abonnement | 01 |
| 03 | Complet — CV principal et versions | 01, 02 |
| 04 | Complet — accueil guidé en 3 étapes, import LinkedIn | 03 |
| 05 | Complet — candidatures, vérification d'offre | 02, 03 |
| 06 | Complet — lettres et modèles de lettre | 02, 03, 05 |
| 07 | **Restreint** — page publique en lecture seule sur identifiant généré | 02, 03 |
| 09 | Complet — Studio, blocs réutilisables, publication pour soi ou pour la communauté | 01, 02, 03 |
| 10 | **Sans modération** — galerie de la communauté, fiche modèle, page auteur, avis, signalement | 09 |
| 13 | **Partiel** — Compte et Mes données | 01, 02 |

Le numéro de lot est celui du CDC ; les lots 08, 11 et 12 n'existent pas dans la v1 et leurs numéros ne sont pas réattribués.

## Lot 01 — Coque applicative

### Objectif

Donner à tout le produit un cadre commun : navigation, thème, états globaux. Chaque écran des autres lots s'y insère sans réinventer ces mécanismes. La direction visuelle est celle des jetons de `tooling/tailwind/theme.css` : papier blanc, filets fins, cartes à plat. La direction « verre façon Apple » du CDC est abandonnée, pas atténuée.

### User stories

- En tant que candidat sur ordinateur, je vois une barre latérale qui me mène à Accueil, Candidatures, Mes CV, Lettres, Modèles et Ma vitrine, avec Paramètres et mon compte en bas.
- En tant que candidat sur mobile, je navigue avec une barre basse de quatre entrées : Accueil, Candidatures, CV, Plus.
- En tant que candidat, je vois d'un coup d'œil combien d'actions m'attendent dans mes candidatures.
- En tant que candidat, je choisis un thème clair ou sombre, ou je laisse le produit suivre mon système.
- En tant que candidat, je ne reste jamais devant un écran vide ou figé : chaque écran me dit s'il charge, s'il a échoué ou s'il a réussi.

### Critères d'acceptation

- Sur grand écran, l'écran affiche une barre latérale fixe ; sur petit écran, il affiche à la place une barre basse de quatre entrées, et l'entrée « Plus » donne accès au reste de la navigation.
- L'entrée « Candidatures » affiche un badge portant le nombre d'actions à faire ; le badge disparaît quand ce nombre est nul.
- L'utilisateur qui bascule en thème sombre obtient une interface sombre immédiatement, sans rechargement, et la préférence est retrouvée à la visite suivante.
- Une page de CV ou de lettre reste blanche et opaque en thème sombre : elle ne change jamais d'apparence selon le thème.
- Pendant un chargement, l'écran affiche un squelette à la forme du contenu attendu, et non une page blanche.
- Après un échec, l'écran affiche une erreur explicite avec un bouton « Réessayer » ; l'erreur d'un seul bloc n'efface pas le reste de la page.
- Après une action réussie, l'utilisateur voit une confirmation brève, accompagnée de l'action utile quand il y en a une (par exemple « Annuler »).
- Toute valeur qui peut changer sans rechargement (compteurs, scores, nombre de vues) s'affiche en chiffres tabulaires, sans que la mise en page bouge quand elle change.

## Lot 02 — Droits et facturation

### Objectif

Proposer deux offres, **Gratuit** et **Aliko Pro**, et garantir que toute limite du produit provient d'un seul endroit. Un module de droits unique répond à deux questions pour tout le produit : « cet utilisateur peut-il faire X ? » et « combien lui reste-t-il de Y ? ». Aucun écran n'applique de règle locale.

### User stories

- En tant que candidat gratuit, je mène tout le parcours (CV, version, lettre, candidature, export) sans payer.
- En tant que candidat qui atteint un plafond, je comprends pourquoi et ce que je peux faire, et je peux répondre « Plus tard » sans perdre mon travail.
- En tant que candidat intéressé par Pro, je compare les deux offres, je paie, et je retrouve mes droits étendus aussitôt.
- En tant qu'abonné, je gère mon abonnement et je retrouve mes factures.
- En tant qu'abonné dont l'abonnement se termine, je ne perds aucune de mes données.

### Critères d'acceptation

- L'écran de comparaison affiche côte à côte les deux offres avec, pour chaque limite de la matrice des droits, la valeur Gratuit et la valeur Pro, et un récapitulatif du prix toutes taxes comprises avant paiement.
- L'écran de comparaison propose Aliko Pro en deux périodes de facturation côte à côte : 9 € par mois ou 79 € par an, toutes taxes comprises ; l'option annuelle affiche l'économie réalisée par rapport à douze mensualités (108 € contre 79 €, soit 29 € d'économie).
- Après un paiement réussi, l'utilisateur voit un écran de bienvenue Pro et, sans se reconnecter, peut créer au-delà des plafonds gratuits.
- Quand l'utilisateur atteint un plafond, l'écran affiche le plafond atteint, la raison, et deux sorties : passer à Pro ou « Plus tard ». Choisir « Plus tard » le ramène là où il était, sans perte.
- Un compteur de ressources restantes (par exemple les lettres) affiche toujours le nombre réellement restant, calculé sur ce que l'utilisateur possède aujourd'hui : supprimer une lettre rend aussitôt un emplacement.
- À la fin d'un abonnement, aucun CV, aucune version, aucune lettre ni aucun modèle n'est supprimé ; ce qui dépasse le plafond gratuit reste visible et consultable, et l'écran l'indique comme « au-delà du quota », en lecture seule, sans le présenter comme bloqué.
- Dans cet état « au-delà du quota », l'utilisateur peut lire, exporter et supprimer ce surplus, mais ne peut pas en créer de nouveau tant qu'il reste au-delà du plafond.
- L'écran de gestion de l'abonnement affiche l'offre courante, la date de fin ou de renouvellement, et la liste des factures téléchargeables.

## Lot 03 — CV principal et versions

### Objectif

Faire du CV une source de contenu unique, dont on dérive des versions ciblées. Le **CV principal** est la référence ; une **version** est une copie adaptée à une offre, rattachée à une candidature. L'invariant central : **modifier une version n'altère jamais le CV principal.**

### User stories

- En tant que candidat, je tiens un CV principal qui contient tout ce que je veux dire de moi.
- En tant que candidat, j'adapte une version à une offre précise sans abîmer mon CV principal.
- En tant que candidat, quand je complète mon CV principal, je choisis quelles sections reporter dans une version existante.
- En tant que candidat, je renomme, duplique ou supprime une version, et je peux revenir sur une suppression.
- En tant que candidat, je rédige un en-tête avec le titre du poste visé et une accroche courte.

### Critères d'acceptation

- L'écran « Mes CV » affiche une grande carte par CV principal, et sous chacune ses versions, avec le nombre de versions, la date de dernière modification et le lien de partage.
- Une version affiche son origine (le CV principal dont elle dérive) et la candidature à laquelle elle est liée.
- Après modification d'une version, l'ouverture du CV principal montre un contenu strictement inchangé.
- La création d'une version propose par défaut le nom « Version pour <entreprise> », où l'entreprise est celle de la candidature ; l'utilisateur peut le changer.
- L'action « mettre à jour depuis le principal » liste les sections ; l'utilisateur coche celles à reporter, et seules les sections cochées sont modifiées dans la version.
- L'en-tête propose un titre de poste et une accroche limitée à 300 caractères ; un compteur affiche en direct le nombre de caractères utilisés et restants, et la saisie au-delà de 300 est refusée avec une explication.
- Après chaque modification, un indicateur affiche « Enregistré » ; si l'enregistrement échoue, l'indicateur le dit et propose de réessayer, sans que la saisie soit perdue.
- La suppression d'une version demande une confirmation, puis affiche une confirmation avec « Annuler » ; l'annulation restitue la version telle qu'elle était.
- L'éditeur affiche en direct, à côté du formulaire, l'aperçu du CV tel qu'il sera exporté.
- Un utilisateur gratuit qui possède déjà un CV principal voit, en tentant d'en créer un second, le plafond atteint (`resume.create`), l'explication, et la sortie « Plus tard » ; Pro n'a pas de plafond.
- Le contenu du CV est organisé en sections : l'utilisateur ajoute une section, la réordonne par glisser-déposer, et masque ou réaffiche chaque section individuellement ; une section masquée disparaît de l'aperçu et de l'export, mais son contenu est conservé.
- L'utilisateur ajoute une photo de profil, la remplace ou la retire ; l'aperçu reflète le changement aussitôt, et un CV sans photo se met en page sans trou.
- L'utilisateur exporte son CV et obtient un fichier PDF dont la mise en page correspond à celle de l'aperçu qu'il voyait, sans décalage de sections, de polices ni de sauts de page.
- Un utilisateur gratuit qui possède déjà trois versions voit, en tentant d'en créer une quatrième, le plafond atteint avec sa sortie « Plus tard ».

## Lot 04 — Accueil guidé et import LinkedIn

### Objectif

Amener un nouvel utilisateur à son premier CV, puis à sa première candidature, sans le laisser devant une page vide ; et lui éviter de tout ressaisir en important son profil LinkedIn, dont l'export arrive avec un délai que le parcours doit absorber.

### User stories

- En tant que nouvel utilisateur, je vois une carte « Ta mise en route » qui me dit quoi faire ensuite.
- En tant qu'utilisateur actif, mon accueil me montre ma prochaine action utile, puis mes candidatures en cours.
- En tant que candidat, je récupère mon profil LinkedIn sans le retaper.
- En tant que candidat qui attend son export, je reprends là où j'en étais, même le lendemain.
- En tant que candidat, je contrôle ce qui est importé avant que mon CV soit créé.

### Critères d'acceptation

- Pour un nouvel utilisateur, l'accueil affiche une carte « Ta mise en route » en **trois** étapes : « Créer ton CV », « Obtenir ton lien de partage », « Envoyer ta première candidature ». Une seule étape est active à la fois.
- Une étape se valide d'elle-même quand l'utilisateur accomplit l'action correspondante ; l'utilisateur peut aussi passer une étape ; la carte disparaît une fois les trois étapes terminées ou passées.
- Pour un utilisateur actif, l'accueil affiche d'abord un bloc « Prochaine action » (par exemple « Relancer Acme »), puis ses candidatures en cours.
- L'import se déroule en trois étapes affichées : demander l'export (instructions précises et lien direct vers LinkedIn), attendre l'email, déposer l'archive.
- À l'étape d'attente, l'écran annonce un délai possible jusqu'à 24 h et propose « Me le rappeler plus tard ». Après ce choix, l'utilisateur reçoit un email de rappel le lendemain, et son accueil affiche une carte de reprise qui le ramène à l'étape de dépôt.
- À l'étape de dépôt, l'utilisateur glisse-dépose son archive et voit une progression. Un mauvais fichier, un fichier trop gros ou un fichier abîmé affichent chacun un message explicite qui dit quoi faire, sans perdre le reste du parcours.
- L'écran de vérification liste les sections trouvées avec leur nombre d'éléments ; l'utilisateur peut décocher une section ou un élément, et voit un aperçu avant création.
- Le CV n'est créé qu'à la confirmation ; tant que l'utilisateur n'a pas confirmé, aucun CV n'est ajouté à son espace.
- Les données importées sont marquées « via LinkedIn » pendant quelques jours.

## Lot 05 — Candidatures

### Objectif

Faire de la **candidature** l'objet central du produit : l'offre visée, la version de CV utilisée, le résultat de vérification, la lettre, le statut et le suivi y sont réunis. La vérification d'offre aide le candidat à adapter son CV, avec un résultat que le candidat peut vérifier et reproduire.

### User stories

- En tant que candidat, je crée une candidature en collant une offre, texte ou lien.
- En tant que candidat, je corrige ce que le produit a lu dans l'offre.
- En tant que candidat, je vois à quel point mon CV correspond à l'offre et ce que je peux faire pour l'améliorer.
- En tant que candidat, j'enchaîne depuis la candidature vers la création d'une version de CV et vers la lettre.
- En tant que candidat, je suis l'avancement de chaque candidature, en liste ou en tableau.

### Critères d'acceptation

- La création se fait en deux étapes : coller l'offre (texte ou lien), puis choisir le CV, le CV principal étant présélectionné.
- Si un lien est illisible, l'écran le dit et propose de coller le texte de l'offre à la place, sans perdre ce qui a été saisi.
- Après la première étape, le poste, l'entreprise, le lieu et le type de contrat lus dans l'offre pré-remplissent le formulaire, un libellé précise qu'ils sont modifiables, et un champ qui n'a pas pu être lu reste vide au lieu d'être deviné.
- Pour une candidature « À envoyer », l'écran affiche un score sur 100 et trois actions concrètes, chacune accompagnée du gain de points qu'elle apporte ; « Corriger » mène à la section du CV concernée.
- **Deux vérifications d'un contenu inchangé donnent exactement le même score.**
- Après correction d'une action, relancer la vérification affiche un score qui a augmenté du gain annoncé pour cette action.
- Les actions proposées proviennent de règles lisibles ; l'écran ne présente jamais le score comme une évaluation par une personne ou une intelligence.
- Pour une candidature dans tout autre statut que « À envoyer », ni le score ni les « 3 actions » ne s'affichent ; l'écran affiche à la place la prochaine action du tableau ci-dessous.
- La prochaine action proposée dépend du statut :

  | Statut | Prochaine action proposée |
  |---|---|
  | À envoyer | « Envoyer » |
  | Envoyée | « Relancer » (proposée après plus de sept jours sans réponse) |
  | Entretien | « Préparer l'entretien » |
  | Offre | « Répondre » |
  | Refus | aucune ; la candidature reste consultable |
- Depuis la candidature, « Créer une version pour Acme » (le nom de l'entreprise étant celui de la candidature) crée une version liée et ouvre son éditeur ; « Écrire la lettre » ouvre la création d'une lettre liée à cette candidature.
- Cinq statuts existent : À envoyer, Envoyée, Entretien, Offre, Refus. Le changement de statut est immédiat à l'écran, et la date de chaque changement apparaît dans la frise de suivi.
- La vue liste est la vue par défaut ; la vue tableau regroupe les candidatures en colonnes par statut et permet de les déplacer d'une colonne à l'autre par glisser-déposer.
- Filtres et recherche réduisent la liste en direct ; l'archivage retire une candidature des vues courantes sans la supprimer, et elle reste retrouvable.
- L'espace d'une candidature affiche l'offre, le CV utilisé, la lettre, la frise de suivi avec les notes, et un bouton principal qui change avec le statut.
- Aucun nombre de vérifications n'est limité ni compté : l'utilisateur gratuit relance la vérification autant qu'il le souhaite.

## Lot 06 — Lettres

### Objectif

Permettre d'écrire, réutiliser et exporter les lettres de motivation sans quitter le produit. Deux objets distincts : les **modèles de lettre**, textes réutilisables à variables, et les **lettres**, liées à une candidature et dont les variables sont déjà remplies.

### User stories

- En tant que candidat, je garde des modèles de lettre réutilisables où l'entreprise et le poste se remplissent tout seuls.
- En tant que candidat, j'écris une lettre pour une candidature précise, à partir d'un modèle ou d'une page blanche.
- En tant que candidat, je sais si une variable n'a pas pu être remplie avant d'envoyer ma lettre.
- En tant que candidat, j'exporte ma lettre en PDF avec la même allure que mon CV.
- En tant que candidat, je transforme une lettre réussie en nouveau modèle.

### Critères d'acceptation

- L'écran « Lettres » présente deux onglets, un pour les modèles de lettre et un pour les lettres.
- Dans un modèle de lettre, les variables (entreprise, poste…) apparaissent sous forme de pilules distinctes du texte courant et ne peuvent pas être modifiées lettre à lettre.
- La création d'une lettre demande d'abord la candidature, puis un modèle ou une page blanche ; l'aperçu montre le remplissage des variables avec les données de la candidature.
- Si une variable reste sans valeur, l'écran affiche une alerte qui la nomme avant tout export ; l'utilisateur peut corriger ou passer outre en connaissance de cause.
- L'en-tête de la lettre reprend les informations du profil sans nouvelle saisie.
- Le texte accepte une mise en forme simple (gras, italique, paragraphes) ; l'indicateur « Enregistrée » s'affiche après chaque modification.
- « Copier » place le texte de la lettre dans le presse-papiers et confirme par un message bref.
- Le PDF d'une lettre reprend la police et la couleur du CV auquel elle est associée, et un CV et sa lettre exportés côte à côte paraissent appartenir au même dossier.
- « Enregistrer comme modèle » crée un modèle de lettre à partir de la lettre, et les valeurs propres à la candidature y redeviennent des variables.
- La recherche, le renommage et la suppression sont disponibles ; la suppression offre « Annuler ».
- Un utilisateur gratuit voit le nombre de lettres qui lui restent ; arrivé à zéro, il voit le plafond atteint avec sa sortie « Plus tard ».

## Lot 07 — Vitrine (restreint)

### Objectif

Offrir au candidat une page publique de son CV, accessible par un simple lien. La v1 livre le strict nécessaire : une page en lecture seule, que son propriétaire met en ligne ou retire à volonté. Les réglages fins sont post-v1.

### User stories

- En tant que candidat, j'obtiens un lien que je peux mettre dans une candidature ou dans une signature d'email.
- En tant que candidat, je décide quand ma page est visible et quand elle ne l'est pas.
- En tant que candidat, je sais que mon email et mon téléphone ne sont jamais publiés sur ma page.
- En tant que visiteur, je lis le profil et je télécharge le CV en PDF.
- En tant que candidat, je vois combien de fois ma page a été consultée.

### Critères d'acceptation

- Chaque candidat dispose d'une adresse publique construite sur un identifiant **généré** ; il ne la choisit pas en v1.
- La page est basée sur un CV principal que le candidat désigne ; elle reflète le contenu de ce CV.
- Un interrupteur « Vitrine en ligne » met la page en ligne ou hors ligne. Hors ligne, l'adresse affiche une page « profil privé » : un état normal et non une erreur, sans contenu du CV.
- **En v1, il n'existe aucun réglage de révélation des coordonnées.** L'email et le téléphone ne sont jamais servis sur la surface publique : ni dans la page, ni dans le PDF téléchargé depuis cette page. L'export que le candidat fait depuis son propre espace les contient normalement.
- La page publique propose un bouton de téléchargement du CV en PDF, dont le rendu correspond à la page.
- Le propriétaire voit un compteur de vues qui augmente quand la page est consultée.
- La page publique est lisible sur mobile comme sur ordinateur, et accessible au clavier.
- Les réglages de visibilité section par section, la section projets, l'identifiant choisi et le choix de plusieurs CV principaux ne sont pas proposés.

## Lot 09 — Studio

### Objectif

Donner aux créateurs de modèles un outil plein écran pour concevoir des **modèles** de CV et des **blocs** réutilisables. Le principe qui gouverne tout : **un modèle ne contient jamais de contenu saisi à la main**. Les textes sont liés à des champs du CV, et les sections répétées sont des répéteurs. Un modèle est donc applicable à n'importe quel CV.

### User stories

- En tant que créateur, je compose une page A4 en assemblant des blocs et je règle leur style.
- En tant que créateur, je lie chaque texte à un champ du CV et je répète une section autant de fois que le CV l'exige.
- En tant que créateur, je teste mon modèle sur plusieurs jeux de données, dont un contenu très long.
- En tant que créateur, je sais si mon modèle sera lu correctement par les robots de tri des recruteurs.
- En tant que candidat, j'applique mon modèle personnel à mon CV.
- En tant que créateur, je glisse un bloc du catalogue à l'endroit voulu de la page et je déplace les blocs directement sur la page.
- En tant que créateur, j'enregistre un bloc composé pour le réutiliser dans mes autres modèles, et je peux le partager avec la communauté.

### Critères d'acceptation

- Un CV se compose avec un modèle que le candidat choisit depuis son CV, parmi les modèles disponibles ; trois modèles de base livrés avec le produit sont disponibles pour tous, Gratuit compris, ainsi que les modèles personnels de l'utilisateur.
- Le candidat applique un modèle personnel à un CV existant : le CV se recompose avec les champs du modèle, sans perte de contenu.
- Le Studio s'ouvre en plein écran, sur ordinateur seulement ; sur un petit écran, il explique qu'il n'est disponible que sur ordinateur et propose de retourner à l'application, sans afficher d'éditeur inutilisable.
- Le créateur compose la page A4 en ajoutant des blocs (clic, ou glisser-déposer depuis le catalogue à l'endroit voulu, y compris dans des colonnes ou un répéteur ; un repère montre où le bloc va tomber), les déplace directement sur la page ou dans les calques, les organise en calques, et règle pour chacun la disposition, l'espacement, la taille, la typographie, le fond, la bordure et les données auxquelles il est lié.
- Un texte du modèle ne peut pas être saisi librement : l'utilisateur le relie à un champ du CV, et l'aperçu affiche la valeur de ce champ.
- Une section répétée est un répéteur : elle s'affiche autant de fois que le CV contient d'éléments, et son nombre d'occurrences suit le CV quand celui-ci change.
- Des styles globaux (couleur d'accent, polices, tailles, espacement) s'appliquent à tout le modèle d'un coup.
- La typographie se choisit dans la liste de polices de la charte ; aucune police ne s'importe en v1.
- Trois jeux d'aperçu sont proposés : données d'exemple, mon CV principal, et un contenu long qui met le modèle à l'épreuve ; sur ce dernier, un débordement de page est visible et signalé.
- Un panneau de lisibilité pour les robots affiche un score et la liste des points qui le font baisser ; **le score est reproductible** (même modèle, même score) et chaque point retiré est expliqué.
- Un bloc sélectionné s'enregistre comme bloc réutilisable (« Mes blocs ») ; il s'insère dans n'importe quel modèle comme un bloc du catalogue, avec des identifiants neufs. Un bloc réutilisable contenant un bloc Pro reste soumis au droit Pro.
- La publication se fait **pour soi** (le modèle apparaît dans les modèles de l'utilisateur) **ou pour la communauté** (le modèle, avec un métier et un style, apparaît dans la galerie du lot 10 sous le nom de son auteur). Republier met à jour la fiche ; retirer de la communauté la supprime de la galerie sans toucher au modèle personnel.
- Un utilisateur gratuit peut créer un modèle personnel et utiliser les blocs du catalogue gratuits ; il voit les blocs réservés à Pro marqués comme tels, avec l'explication et la sortie « Plus tard » quand il tente de s'en servir.
- Un utilisateur gratuit qui a déjà son modèle personnel voit, en tentant d'en créer un second, le plafond atteint avec sa sortie « Plus tard ».
- Le PDF d'un CV rendu avec un modèle du Studio est identique à l'aperçu affiché à l'écran.

## Lot 10 — Modèles de la communauté (sans modération)

### Objectif

Donner aux candidats des modèles faits par d'autres créateurs, et aux créateurs une audience. La v1 publie **sans modération préalable** : la qualité repose sur les avis et le signalement.

### User stories

- En tant que candidat, je parcours les modèles, je les filtre et je les trie, puis j'en vois un avec mes propres données avant de l'utiliser.
- En tant que candidat, j'enregistre un modèle pour plus tard, je le note, je le signale s'il pose problème.
- En tant que créateur, je vois les statistiques de mes modèles publiés et la page qui présente mon travail.

### Critères d'acceptation

- `/modeles` est une galerie à quatre onglets : Tous, Par Aliko (les trois modèles de base), Communauté, Mes modèles.
- Filtres : métier, style, compatible robots (score de lisibilité ≥ 80), gratuit (aucun bloc Pro) ; tris : populaires (utilisations + enregistrements), récents, mieux notés.
- La fiche d'un modèle montre un grand aperçu rendu **avec le CV principal de l'utilisateur** (données d'exemple s'il n'en a pas), l'auteur avec un lien vers sa page, la note moyenne et les avis, le score de lisibilité pour les robots et la couleur d'accent ; elle propose « Utiliser » (appliquer au CV), « Enregistrer » et « Signaler ».
- Un utilisateur note un modèle de 1 à 5 avec un commentaire facultatif ; un seul avis par utilisateur et par modèle, modifiable. On ne note pas son propre modèle.
- « Signaler » demande un motif ; le modèle signalé disparaît de la galerie pour celui qui l'a signalé. Aucune modération préalable en v1.
- La page auteur liste ses modèles publiés pour la communauté.
- « Mes modèles » montre l'état de chaque modèle (Brouillon, Publié pour moi, Communauté) et, pour un modèle de la communauté, ses utilisations, enregistrements et sa note moyenne.

## Lot 13 — Paramètres (partiel)

### Objectif

Réunir les réglages personnels et les obligations de confidentialité. La v1 couvre **Compte** et **Mes données**. Les autres rubriques du CDC (Messages, Abonnement, Développeurs) sont reportées ou vivent ailleurs : l'abonnement est l'écran du lot 02.

### User stories

- En tant qu'utilisateur, je modifie ma photo, mon nom, mon email, mon mot de passe, ma langue et mon thème.
- En tant qu'utilisateur, je télécharge toutes mes données.
- En tant qu'utilisateur, je supprime mon compte en sachant exactement ce que cela entraîne.

### Critères d'acceptation

- La rubrique « Compte » permet de modifier la photo, le prénom, le nom, l'email, le mot de passe, la langue et le thème (clair, sombre ou automatique).
- Un changement d'email ou de mot de passe demande une confirmation et affiche un message de succès ou une erreur explicite.
- La rubrique « Mes données » propose le téléchargement de toutes les données de l'utilisateur ; il obtient une archive qui contient l'ensemble de ce qui lui appartient : CV, versions, lettres, candidatures, modèles, réglages et fichiers téléversés.
- La suppression du compte annonce, avant toute confirmation, ce qui est supprimé et ce qui est révoqué.
- Le bouton de suppression reste inactif tant que l'utilisateur n'a pas saisi exactement l'adresse email de son compte ; une saisie différente laisse l'action impossible.
- Après suppression, l'utilisateur est déconnecté, et la connexion avec cet email ne retrouve plus aucune donnée.
- L'adresse publique d'un compte supprimé ne sert plus aucun contenu.

## Matrice des droits

Une ligne par action contrôlée par le module de droits. La première colonne donne le nom d'action, repris tel quel dans `AppFlow.md` et `TRD.md`.

| Action | Gratuit | Pro |
|---|---|---|
| `resume.create` — CV principaux | 1 | Illimités |
| `resumeVersion.create` — versions pour une offre | 3 | Illimitées |
| `letter.create` — lettres | 2 | Illimitées |
| `template.create` — modèles personnels du Studio | 1 modèle personnel | Illimités |
| Accès aux blocs du catalogue | blocs `free` | Tous les blocs |
| Vitrine | Lien simple | Vitrine complète (post-v1) |

Ce que la matrice ne contient pas, volontairement :

- **aucune ligne pour les vérifications d'offre** : la vérification ne coûte rien et reste illimitée pour tous ;
- aucune ligne pour l'import de polices, reporté ;
- aucune ligne pour les mises à jour par message, le postuler en un clic, les webhooks ou la relecture professionnelle, tous hors v1.

**Règle.** Le parcours complet reste faisable en Gratuit. Tout plafond atteint s'accompagne d'une explication et d'une sortie « Plus tard ». Les quotas se comptent sur ce que l'utilisateur possède réellement : supprimer rend la place.

**Au-delà du plafond.** Un utilisateur dont les droits baissent (fin d'abonnement) garde l'accès en lecture à tout ce qu'il a créé. Seule la création est limitée tant que le surplus existe.

## Exigences transverses

### Accessibilité

- Toute fonction est utilisable au clavier, avec un focus visible à chaque étape.
- Les contrastes respectent les seuils d'accessibilité en thème clair comme en thème sombre.
- Les animations sont réduites ou supprimées quand l'utilisateur a demandé *Réduire les animations* à son système, sans perte d'information.
- Un état n'est jamais porté par la couleur seule : une pastille de statut porte toujours son libellé.

### Responsive

- Chaque écran est utilisable sur ordinateur et sur mobile, à l'exception du Studio, réservé à l'ordinateur et qui l'annonce sur mobile.
- La vitrine publique est pensée d'abord pour le mobile, car un recruteur l'ouvre souvent depuis un téléphone.

### États par écran

- Chaque écran fournit quatre états : chargement (squelette), vide (avec une invitation à agir), erreur (avec « Réessayer ») et succès (confirmation brève).
- Aucun écran n'affiche une page blanche ou une erreur technique brute.

### Langue

- Le français est la seule langue d'interface en v1. L'internationalisation est hors périmètre.

### Confidentialité

- Les coordonnées (email, téléphone) ne sont jamais servies sur une surface publique ; l'export personnel du candidat les contient.
- L'utilisateur peut exporter toutes ses données et supprimer son compte, depuis l'application, sans demander à personne.
- Un bandeau de consentement aux cookies s'affiche à la première visite ; refuser est aussi simple qu'accepter, et le refus est respecté.
- Les pages de confidentialité et de conditions d'utilisation sont accessibles depuis le pied de page et depuis l'inscription.

### Droits

- Toute limite d'usage vient du module de droits, jamais d'une règle propre à un écran. Une limite appliquée ailleurs est un défaut du produit.

### Fidélité du document

- Le PDF reste le livrable final envoyé aux recruteurs : ce que l'utilisateur voit à l'écran est ce qu'il obtient en PDF, sans décalage de mise en page.

### Reproductibilité

- Toute évaluation chiffrée affichée à l'utilisateur (score d'une candidature, lisibilité pour les robots) est reproductible et explicable : le même contenu donne le même résultat, et l'utilisateur peut voir pourquoi.

## Post-v1

Chaque ligne est un lot ou une fonction reconnue, non planifiée en détail. Aucune spécification n'est donnée ici.

| Élément | Dépend de | Statut |
|---|---|---|
| Lot 08 — Mises à jour du CV par message | 02, 03 | post-v1 |
| Modération des modèles de la communauté avant publication (En revue / À corriger) | 10 | post-v1 |
| Version publique de `/modeles` sans compte | 10, 12 | post-v1 |
| Lot 11 — Relecture professionnelle en temps réel | 02, 03 | post-v1 |
| Lot 12 — Landing page et site public | 01, 02, 10, 11 | post-v1 |
| Onglet Développeurs (clés d'accès, webhooks, export technique) | 02, 13 | post-v1 |
| Vitrine complète : identifiant choisi, visibilité par section, projets, plusieurs CV principaux | 07 | post-v1 |
| Import de polices dans le Studio | 09, 02 | post-v1 |
| Petit modèle de langage auto-hébergé et recherche sur les données du produit | 05 | post-v1 |

La v1 reste entièrement déterministe et se livre sans le petit modèle. Elle conserve toutefois les données qui lui serviront plus tard : offres collées, versions de CV, scores avant et après correction, et issue réelle de chaque candidature.

Les rubriques « Messages » et « Abonnement » du lot 13 suivent leur lot d'origine : « Abonnement » est l'écran de gestion du lot 02, « Messages » dépend du lot 08.

## Hors périmètre v1

- Applications mobiles natives.
- Candidature automatique sur des sites d'emploi tiers.
- Place de marché de relecteurs ouverte sans validation manuelle.
- Internationalisation au-delà du français.
