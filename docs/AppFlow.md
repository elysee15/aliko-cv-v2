# AppFlow — Aliko

> **Source de vérité :** ce document pour les écrans, leurs états et leurs transitions.
> **Ne couvre pas :** aucun composant, aucun schéma de données. Voir `PRD.md` pour le quoi, `BackendSchema.md` pour les données.

Ce document dit quels écrans existent, ce que chacun lit, ce qu'il offre et dans quels états il peut se trouver. Les lots, les critères d'acceptation et la matrice des droits sont ceux de [PRD.md](PRD.md) et ne sont pas redéfinis ici ; un écran renvoie au lot qui le justifie.

## Carte des routes

Les chemins ci-dessous sont relatifs à leur groupe de routes. Le groupe fixe la coque : `(app)` est dans la coque applicative, `(auth)` est une page centrée sans navigation, `(studio)` et la page publique sont hors coque.

### Groupe `apps/nextjs/src/app/(app)/`

| Route | Lot | But en une ligne |
|---|---|---|
| `/` | 04 | Accueil : carte « Ta mise en route » pour un nouvel utilisateur, « Prochaine action » puis candidatures en cours pour un utilisateur actif |
| `/candidatures` | 05 | Liste des candidatures (vue par défaut) ou tableau par statut, avec filtres, recherche et archivage |
| `/candidatures/nouvelle` | 05 | Création en deux étapes : coller l'offre, puis choisir le CV |
| `/candidatures/[id]` | 05 | Espace d'une candidature : offre, vérification, CV utilisé, lettre, frise de suivi |
| `/cv` | 03 | Mes CV : une grande carte par CV principal, ses versions dessous |
| `/cv/[id]` | 03 | Éditeur de CV, principal ou version, avec aperçu en direct |
| `/lettres` | 06 | Deux onglets : Modèles de lettre et Lettres |
| `/lettres/nouvelle` | 06 | Création d'une lettre : candidature, puis modèle ou page blanche |
| `/lettres/[id]` | 06 | Éditeur d'une lettre ou d'un modèle de lettre |
| `/modeles` | 09, 10 | Galerie : Tous, Par Aliko, Communauté, Mes modèles ; ouverture dans le Studio |
| `/modeles/[templateId]` | 10 | Fiche d'un modèle : aperçu avec mes données, avis, Utiliser, Enregistrer, Signaler |
| `/auteurs/[authorId]` | 10 | Page auteur : ses modèles de la communauté |
| `/vitrine` | 07 | Ma vitrine : interrupteur en ligne, CV de base, lien, compteur de vues |
| `/parametres/compte` | 13 | Paramètres › Compte : photo, nom, email, mot de passe, langue, thème |
| `/parametres/donnees` | 13 | Paramètres › Mes données : export de toutes les données, suppression du compte |
| `/abonnement` | 02 | Comparaison Gratuit / Pro, paiement, gestion de l'abonnement et factures |
| `/import-linkedin` | 04 | Import du profil LinkedIn en trois étapes, puis vérification avant création |

### Groupe `apps/nextjs/src/app/(auth)/`

| Route | Lot | But en une ligne |
|---|---|---|
| `/connexion` | 01 | Ouvrir une session |
| `/inscription` | 01 | Créer un compte, avec accès aux pages de confidentialité et de conditions |
| `/mot-de-passe-oublie` | 01 | Demander un lien de réinitialisation |
| `/reinitialisation` | 01 | Choisir un nouveau mot de passe depuis le lien reçu |
| `/verification` | 01 | Confirmer l'adresse depuis le lien reçu |

### Hors coque

| Route | Lot | But en une ligne |
|---|---|---|
| `apps/nextjs/src/app/(studio)/studio/[templateId]` | 09 | Studio plein écran, desktop seulement |
| `/<identifiant>` | 07 | Page publique du candidat, en lecture seule, sans authentification |
| `/confidentialite`, `/conditions` | 01 | Pages de confidentialité et de conditions d'utilisation, publiques |

## Coque applicative

La coque enveloppe tous les écrans du groupe `(app)` et aucun autre. Elle est du lot 01.

- **Barre latérale desktop**, fixe : Accueil, Candidatures, Mes CV, Lettres, Modèles, Ma vitrine ; en bas, Paramètres et le compte (thème, déconnexion).
- **Barre basse mobile**, à quatre entrées : Accueil, Candidatures, CV, Plus. « Plus » ouvre le reste : Lettres, Modèles, Ma vitrine, Abonnement, Paramètres, compte.
- **Badge d'actions à faire** sur « Candidatures » : il porte le nombre de candidatures dont la prochaine action est ouverte et disparaît quand ce nombre est nul. Son nombre s'affiche en chiffres tabulaires.
- **Thème** clair, sombre ou automatique, appliqué sans rechargement. Une page de CV ou de lettre reste blanche et opaque dans tous les thèmes.
- **Bandeau de consentement aux cookies** à la première visite, sur la coque comme sur la page publique ; refuser est aussi simple qu'accepter.
- **Plafond atteint**, écran commun à tous les lots : quand une action dépasse un droit (`resume.create`, `resumeVersion.create`, `letter.create`, `template.create`, bloc réservé à Pro), la tentative affiche le plafond atteint, la raison, et deux sorties : « Passer à Pro » (vers `/abonnement`) ou « Plus tard », qui ramène exactement là où l'utilisateur était. Aucun écran ne porte de règle de limite propre.
- **Au-delà du quota** : après une fin d'abonnement, ce qui dépasse le plafond gratuit reste visible, consultable, exportable et supprimable, marqué « au-delà du quota » en lecture seule. Seule la création est refusée, par le plafond atteint ci-dessus.

Les quatre états nommés dans chaque écran (`squelette`, `vide`, `erreur`, `succès`) sont définis une fois dans la section « Les quatre états » ; chaque écran dit ci-dessous ce qu'ils signifient pour lui.

### Accueil — `/`

- **But.** Dire quoi faire ensuite, sans page vide.
- **Lit.** Le nombre de CV, de candidatures et leur statut, l'avancement de la mise en route, l'éventuel import LinkedIn en attente.
- **Offre.** Pour un nouvel utilisateur, la carte « Ta mise en route » en trois étapes (« Créer ton CV », « Obtenir ton lien de partage », « Envoyer ta première candidature »), une seule active à la fois, chaque étape pouvant être passée ; la carte disparaît quand les trois sont terminées ou passées. Pour un utilisateur actif, le bloc « Prochaine action » (par exemple « Relancer Acme »), puis les candidatures en cours. Une carte de reprise ramène à l'étape de dépôt de l'import quand l'utilisateur a choisi « Me le rappeler plus tard ».
- **squelette.** La carte de mise en route ou le bloc « Prochaine action » et trois lignes de candidatures, à leur forme.
- **vide.** Il n'y en a pas au sens strict : l'absence de CV et de candidature est le cas du nouvel utilisateur, servi par la carte de mise en route qui invite à créer le CV.
- **erreur.** Chaque bloc échoue seul : « Prochaine action » en erreur n'efface ni la mise en route ni les candidatures ; chaque bloc en erreur porte son « Réessayer ».
- **succès.** Une étape qui se valide d'elle-même passe à l'étape suivante avec un toast bref ; passer une étape propose « Annuler ».

### Candidatures — `/candidatures`

- **But.** Suivre l'avancement de chaque candidature.
- **Lit.** Les candidatures non archivées avec entreprise, poste, statut, date du dernier changement et prochaine action.
- **Offre.** Vue liste par défaut et vue tableau en colonnes par statut (À envoyer, Envoyée, Entretien, Offre, Refus) où l'on déplace une candidature de colonne en colonne par glisser-déposer ; filtres et recherche qui réduisent en direct ; archivage ; « Nouvelle candidature ». Une pastille de statut porte toujours son libellé.
- **squelette.** Lignes de liste, ou colonnes du tableau avec cartes grises, selon la vue active.
- **vide.** Aucune candidature : invitation « Colle une offre pour créer ta première candidature », bouton vers `/candidatures/nouvelle`. Filtre sans résultat : message « Aucune candidature ne correspond » avec « Effacer les filtres ».
- **erreur.** Message dans la zone de liste, barre de filtres conservée, « Réessayer ». Un déplacement refusé dans le tableau remet la carte dans sa colonne d'origine et le dit.
- **succès.** Déplacement ou changement de statut visible aussitôt, date inscrite dans la frise ; l'archivage affiche un toast avec « Annuler ».

### Nouvelle candidature — `/candidatures/nouvelle`

- **But.** Créer une candidature depuis une offre.
- **Lit.** L'offre collée (texte ou lien), la liste des CV principaux.
- **Offre.** Étape 1 : coller l'offre. Étape 2 : formulaire pré-rempli avec poste, entreprise, lieu et type de contrat, un libellé disant qu'ils sont modifiables, un champ non lu laissé vide ; puis choix du CV, le CV principal présélectionné.
- **squelette.** Après l'étape 1, le formulaire de l'étape 2 en lignes grises le temps de la lecture de l'offre.
- **vide.** Étape 1 sans saisie : le champ d'offre vide avec une aide courte ; le bouton de passage reste inactif. Un champ de l'offre non lu reste vide et n'est jamais deviné.
- **erreur.** Lien illisible : l'écran le dit et propose de coller le texte de l'offre à la place, sans perdre ce qui a été saisi ; « Réessayer » relit le lien.
- **succès.** La candidature s'ouvre dans son espace, avec son résultat de vérification, et un toast confirme la création.

### Espace candidature — `/candidatures/[id]`

- **But.** Réunir tout ce qui touche à une offre.
- **Lit.** L'offre, le statut et la frise de suivi avec notes, le CV utilisé, la lettre liée, le score de vérification et ses actions.
- **Offre.** Un bouton principal qui change avec le statut :

  | Statut | Résultat de vérification | Bouton principal |
  |---|---|---|
  | À envoyer | score sur 100 et trois actions, chacune avec son gain de points | « Envoyer » |
  | Envoyée | ni score ni actions | « Relancer » (proposée après plus de sept jours sans réponse) |
  | Entretien | ni score ni actions | « Préparer l'entretien » |
  | Offre | ni score ni actions | « Répondre » |
  | Refus | ni score ni actions | aucun ; la candidature reste consultable |

  Pour une candidature « À envoyer », chaque action offre « Corriger ». Le bloc offre aussi « Créer une version pour Acme » et « Écrire la lettre » (le nom étant celui de l'entreprise de la candidature), le changement de statut, l'ajout de notes, l'archivage. La vérification est illimitée et se relance à volonté.
- **squelette.** Titre, bloc de score et frise à leur forme.
- **vide.** Pas de lettre : le bloc lettre invite à « Écrire la lettre ». Pas de version : invitation à « Créer une version pour Acme ». Pas de note : champ de note invitant à écrire.
- **erreur.** La vérification en erreur n'efface pas le reste de l'espace ; son bloc affiche « Réessayer ». Un changement de statut qui échoue rétablit l'ancien statut et le dit.
- **succès.** Changement de statut immédiat, date dans la frise, toast bref. Le score après correction augmente du gain annoncé pour l'action corrigée.

### Mes CV — `/cv`

- **But.** Tenir le CV principal et ses versions.
- **Lit.** Les CV principaux, leurs versions (nombre, date de dernière modification, lien de partage, candidature liée, origine).
- **Offre.** Une grande carte par CV principal, ses versions dessous ; ouvrir, renommer, dupliquer, supprimer une version ; « Mettre à jour depuis le principal » ; export PDF ; création d'un CV principal ou d'une version, soumise au plafond atteint.
- **squelette.** Une grande carte et deux lignes de versions grises.
- **vide.** Aucun CV : « Crée ton CV » avec deux entrées, partir de zéro ou importer depuis LinkedIn (vers `/import-linkedin`). Un CV sans version : invitation à en dériver une depuis une candidature.
- **erreur.** Erreur dans la zone concernée avec « Réessayer ». Une version au-delà du quota reste ouvrable en lecture et marquée comme telle.
- **succès.** La suppression d'une version demande une confirmation, puis affiche un toast avec « Annuler » qui la restitue telle qu'elle était ; la duplication et le renommage confirment par un toast bref.

### Éditeur de CV — `/cv/[id]`

- **But.** Rédiger le CV principal ou adapter une version, sans jamais altérer le principal depuis une version.
- **Lit.** Les sections du CV, l'en-tête (titre du poste visé, accroche), la photo, le modèle choisi, l'origine et la candidature de la version.
- **Offre.** Le formulaire à côté de l'aperçu en direct, tel qu'il sera exporté ; ajout, réordonnancement par glisser-déposer, masquage et réaffichage de section ; accroche limitée à 300 caractères avec compteur ; photo à ajouter, remplacer ou retirer ; choix du modèle ; « Mettre à jour depuis le principal » avec liste de sections à cocher ; export PDF ; indicateur « Enregistré ».
- **squelette.** Formulaire en champs gris et page A4 grise à gauche et à droite du séparateur.
- **vide.** CV sans contenu : chaque section vide invite à la remplir ; un CV sans photo se met en page sans trou.
- **erreur.** Échec d'enregistrement : l'indicateur le dit et propose « Réessayer », sans perdre la saisie. Échec d'export : message dans l'écran, « Réessayer ». Saisie au-delà de 300 caractères : refusée avec explication.
- **succès.** Indicateur « Enregistré » après chaque modification ; toast bref à l'export ; la mise à jour depuis le principal ne modifie que les sections cochées.

### Lettres — `/lettres`

- **But.** Retrouver modèles de lettre et lettres.
- **Lit.** Les modèles de lettre, les lettres avec leur candidature liée, le nombre de lettres restantes en Gratuit.
- **Offre.** Deux onglets, Modèles et Lettres ; recherche, renommage, suppression ; « Nouvelle lettre » vers `/lettres/nouvelle` ; compteur de lettres restantes, toujours le nombre réellement restant.
- **squelette.** Onglets réels et trois lignes grises dessous.
- **vide.** Onglet Lettres : « Écris ta première lettre depuis une candidature ». Onglet Modèles : « Enregistre une lettre comme modèle pour la réutiliser ». Recherche sans résultat : message dédié et « Effacer la recherche ».
- **erreur.** Message dans l'onglet actif, l'autre onglet reste lisible, « Réessayer ».
- **succès.** La suppression affiche un toast avec « Annuler » ; supprimer une lettre rend aussitôt un emplacement au compteur.

### Création et édition d'une lettre — `/lettres/nouvelle`, `/lettres/[id]`

- **But.** Écrire une lettre liée à une candidature, ou un modèle de lettre réutilisable.
- **Lit.** La candidature choisie (entreprise, poste), le profil pour l'en-tête, le CV associé pour la police et la couleur.
- **Offre.** Création : choisir la candidature, puis un modèle ou une page blanche, avec aperçu du remplissage des variables ; édition avec mise en forme simple (gras, italique, paragraphes) ; variables en pilules, non modifiables lettre à lettre ; « Copier » ; export PDF ; « Enregistrer comme modèle » ; indicateur « Enregistrée ». Si une variable reste sans valeur, une alerte la nomme avant tout export ; l'utilisateur peut corriger ou passer outre.
- **squelette.** Zone de texte et aperçu en gris.
- **vide.** Aucune candidature à choisir : invitation à en créer une d'abord, lien vers `/candidatures/nouvelle`. Lettre sans texte : placeholder invitant à écrire.
- **erreur.** Échec d'enregistrement : l'indicateur le dit, « Réessayer », texte conservé. Candidature introuvable : message et retour à `/lettres`.
- **succès.** « Enregistrée » après chaque modification ; « Copier » confirme par un toast bref ; « Enregistrer comme modèle » confirme par un toast avec lien vers le modèle créé, dont les valeurs propres à la candidature redeviennent des variables.

### Modèles — `/modeles`

- **But.** Choisir, créer et appliquer des modèles de CV.
- **Lit.** Les trois modèles de base, les modèles de la communauté, les modèles personnels de l'utilisateur, l'usage du plafond `template.create`.
- **Offre.** Onglets Tous, Par Aliko, Communauté, Mes modèles ; filtres métier, style, compatible robots, gratuit ; tris populaires, récents, mieux notés. Chaque modèle de la galerie ouvre sa fiche (`/modeles/[templateId]`). « Mes modèles » montre l'état (Brouillon, Publié pour moi, Communauté) et les statistiques d'un modèle de la communauté ; « Créer un modèle » et « Ouvrir dans le Studio » (vers le Studio, desktop seulement) ; « Appliquer à un CV » qui recompose un CV existant sans perte de contenu. Les blocs réservés à Pro sont marqués comme tels dans le Studio.
- **squelette.** Grille de vignettes grises.
- **vide.** Aucun modèle personnel : les trois modèles de base restent visibles, et un bloc invite à « Créer ton premier modèle » ; sur mobile, la même invitation précise que le Studio demande un ordinateur.
- **erreur.** Message dans la zone, « Réessayer ».
- **succès.** Un modèle appliqué ouvre le CV recomposé, avec un toast bref ; un modèle publié pour soi apparaît dans cette liste.

### Fiche modèle — `/modeles/[templateId]`

- **But.** Juger un modèle avec ses propres données avant de l'utiliser.
- **Lit.** Le modèle, le CV principal (données d'exemple à défaut), les avis.
- **Offre.** Grand aperçu, auteur (lien vers `/auteurs/[authorId]`), note moyenne et avis, lisibilité pour les robots, couleur d'accent ; « Utiliser » (applique au CV), « Enregistrer », « Signaler » (avec un motif), « Noter » (1 à 5, commentaire facultatif, jamais son propre modèle).
- **erreur.** Modèle introuvable ou retiré : message et retour à `/modeles`.

### Page auteur — `/auteurs/[authorId]`

- **But.** Voir le travail d'un créateur.
- **Offre.** Nom de l'auteur, ses modèles de la communauté avec leur note et leurs utilisations, chacun vers sa fiche.
- **vide.** Aucun modèle publié : message et retour à `/modeles`.

### Ma vitrine — `/vitrine`

- **But.** Mettre en ligne ou retirer la page publique du candidat.
- **Lit.** L'adresse publique générée, le CV principal sur lequel la page repose, l'état en ligne ou hors ligne, le nombre de vues.
- **Offre.** Interrupteur « Vitrine en ligne » ; copie du lien ; choix du CV principal de base ; aperçu ; compteur de vues en chiffres tabulaires. Aucun réglage de révélation des coordonnées n'existe : l'email et le téléphone ne sont jamais servis sur la page, et un rappel visible l'indique. Pas de choix d'identifiant ni de réglage par section.
- **squelette.** Interrupteur, lien et aperçu en gris.
- **vide.** Aucun CV principal : la vitrine ne peut pas être mise en ligne ; l'écran invite à créer un CV, lien vers `/cv`. Hors ligne : état normal, l'adresse affichera « profil privé ».
- **erreur.** Un interrupteur qui échoue revient à sa position précédente, le dit et propose « Réessayer ».
- **succès.** Mise en ligne ou retrait confirmés par un toast bref, avec « Annuler » ; le compteur de vues augmente à chaque consultation.

### Paramètres › Compte — `/parametres/compte`

- **But.** Régler le profil et les préférences.
- **Lit.** Photo, prénom, nom, email, langue, thème.
- **Offre.** Modification de chaque champ ; thème clair, sombre ou automatique ; changement d'email ou de mot de passe avec confirmation. Le français est la seule langue d'interface.
- **squelette.** Formulaire en champs gris.
- **vide.** Pas de photo : l'initiale du nom en remplacement, avec « Ajouter une photo ».
- **erreur.** Message explicite par champ ; un changement d'email ou de mot de passe refusé dit pourquoi, « Réessayer ».
- **succès.** Toast bref de confirmation ; le thème s'applique sans rechargement et se retrouve à la visite suivante.

### Paramètres › Mes données — `/parametres/donnees`

- **But.** Exercer ses droits sur ses données.
- **Lit.** Rien d'affiché au-delà de l'adresse email du compte, nécessaire à la confirmation de suppression.
- **Offre.** « Télécharger toutes mes données » (CV, versions, lettres, candidatures, modèles, réglages, fichiers téléversés) ; suppression du compte, qui annonce d'abord ce qui est supprimé et ce qui est révoqué. Le bouton de suppression reste inactif tant que l'adresse email exacte du compte n'est pas saisie.
- **squelette.** Deux blocs gris, un par action.
- **vide.** Sans objet : le compte a toujours un email à saisir ; un compte sans contenu obtient simplement une archive minimale.
- **erreur.** Échec de génération de l'archive ou de suppression : message explicite, « Réessayer » ; un échec de suppression ne déconnecte pas.
- **succès.** Archive prête : toast avec le téléchargement. Suppression : l'utilisateur est déconnecté et ramené à `/connexion` avec un message de confirmation ; l'adresse publique ne sert plus aucun contenu. Cette action n'est pas réversible et ne propose pas « Annuler ».

### Abonnement — `/abonnement`

- **But.** Comparer les offres, payer, gérer l'abonnement, retrouver ses factures.
- **Lit.** L'offre courante, la date de fin ou de renouvellement, les factures, les valeurs Gratuit et Pro de la matrice des droits.
- **Offre.** Pour un utilisateur Gratuit : comparaison côte à côte Gratuit et Aliko Pro, avec pour chaque limite sa valeur dans chaque offre ; deux périodes de facturation, 9 € par mois ou 79 € par an toutes taxes comprises, l'annuel affichant 29 € d'économie (108 € contre 79 €) ; récapitulatif du prix avant paiement. Pour un abonné : offre courante, date, gestion de l'abonnement, liste des factures téléchargeables. Après paiement : écran de bienvenue Pro.
- **squelette.** Deux colonnes d'offres grises, ou fiche d'abonnement et lignes de factures grises.
- **vide.** Aucune facture : « Tes factures apparaîtront ici après ton premier paiement ».
- **erreur.** Paiement refusé ou interrompu : message qui dit quoi faire, « Réessayer », aucune perte de ce qui a été créé. Erreur de chargement des factures : bloc isolé avec « Réessayer ».
- **succès.** Écran de bienvenue Pro ; l'utilisateur crée au-delà des plafonds gratuits sans se reconnecter. À la fin d'un abonnement, l'écran indique que rien n'a été supprimé et que le surplus est « au-delà du quota ».

### Import LinkedIn — `/import-linkedin`

- **But.** Créer un CV depuis l'export LinkedIn, malgré un délai pouvant atteindre 24 h.
- **Lit.** L'étape atteinte, l'archive déposée, les sections trouvées avec leur nombre d'éléments.
- **Offre.** Trois étapes affichées : demander l'export (instructions et lien direct vers LinkedIn), attendre l'email (délai annoncé jusqu'à 24 h, « Me le rappeler plus tard »), déposer l'archive par glisser-déposer avec progression. Puis un écran de vérification : sections décochables, éléments décochables, aperçu. Le CV n'est créé qu'à la confirmation.
- **squelette.** Étape en cours à sa forme ; écran de vérification en lignes grises pendant la lecture de l'archive.
- **vide.** Archive sans section exploitable : message qui explique, avec « Créer mon CV sans import ».
- **erreur.** Un mauvais fichier, un fichier trop gros et un fichier abîmé ont chacun leur message qui dit quoi faire ; le reste du parcours est conservé, « Réessayer » relance le dépôt.
- **succès.** À la confirmation, le CV est créé et s'ouvre dans l'éditeur ; les données importées sont marquées « via LinkedIn » pendant quelques jours. Choisir « Me le rappeler plus tard » affiche un toast, déclenche l'email du lendemain et la carte de reprise sur l'accueil.

## Authentification

Le groupe `apps/nextjs/src/app/(auth)/` est hors coque : une page centrée, sans barre latérale, sans barre basse, accessible sans session. Une session ouverte qui visite l'un de ces écrans est renvoyée à `/`. Les quatre états y existent aussi : `squelette` pendant l'envoi, `vide` sans objet (un formulaire est toujours son propre état de départ), `erreur` ci-dessous, `succès` par la redirection indiquée.

| Écran | Erreurs nommées | Après succès |
|---|---|---|
| `/connexion` | Identifiants invalides : message unique, sans dire lequel des deux champs est faux. Adresse non vérifiée : message avec « Renvoyer le lien » | Retour à la page demandée avant la connexion, sinon `/` |
| `/inscription` | Adresse déjà utilisée ; mot de passe trop faible, avec la règle | `/verification` en attente, avec rappel de consulter sa boîte |
| `/mot-de-passe-oublie` | Aucune erreur révélatrice : le message de succès est identique que l'adresse existe ou non | Message « Si un compte existe, un lien a été envoyé » sur place |
| `/reinitialisation` | Jeton expiré ou déjà utilisé : message avec « Demander un nouveau lien » vers `/mot-de-passe-oublie` | `/connexion` avec message « Mot de passe modifié » |
| `/verification` | Jeton expiré : message avec « Renvoyer le lien » | `/` ; un nouvel utilisateur y trouve la carte « Ta mise en route » |

Les pages de confidentialité et de conditions d'utilisation sont accessibles depuis `/inscription` et depuis le pied de page. Chaque erreur de formulaire est portée par un texte et pas seulement par la couleur ; « Réessayer » accompagne toute erreur qui n'est pas de saisie (réseau, serveur).

## Studio

Route `apps/nextjs/src/app/(studio)/studio/[templateId]`. Elle vit hors de la coque applicative : plein écran, sans barre latérale ni barre basse. C'est l'outil des créateurs de modèles (lot 09).

**Le Studio est desktop seulement.** Sur mobile, la route n'affiche pas d'éditeur, même réduit : elle affiche un renvoi explicite, un texte (« Le Studio n'est disponible que sur ordinateur ») et un bouton « Retour à l'application » qui mène à `/modeles`. Aucune mise en page dégradée n'est proposée.

### Les trois panneaux

- **Gauche : Ajouter, Calques et Communauté.** « Ajouter » liste les blocs du catalogue et « Mes blocs » ; les blocs réservés à Pro y sont marqués comme tels. Un bloc s'ajoute au clic, ou se glisse sur la page à l'endroit voulu (un repère montre où il tombe). « Calques » montre l'arbre des blocs de la page, que l'on réordonne. « Communauté » liste les blocs partagés par les autres créateurs, insérables de la même façon.
- **Centre : la page.** Le canevas affiche le modèle tel qu'il sera rendu, y compris en PDF, au format A4 ou Lettre US choisi dans l'en-tête, avec zoom et règles en mm. Le contenu long se répartit sur autant de pages que le PDF, séparées par un repère « Page 2 », « Page 3 »… Un bloc de la page se déplace en le glissant, sur n'importe quelle page ; le bloc sélectionné porte une étiquette « nom · type », ses copies répétées sont en pointillé. Le sélecteur de jeu d'aperçu propose données d'exemple, mon CV principal et contenu long. Un répéteur en « Réduire l'espacement » qui déborde encore est signalé sur le bord de la page 1 et dans le panneau Style.
- **Droite : Style.** Disposition, espacement, taille, typographie, fond, bordure et données liées pour le bloc sélectionné, et « Enregistrer dans mes blocs » ; styles globaux du modèle (couleur d'accent, polices, tailles, espacement). La typographie se choisit dans la liste de polices de la charte ; aucune police ne s'importe.
- **Lisibilité pour les robots.** Un panneau affiche le score et la liste des points qui le font baisser, chacun expliqué ; le score est reproductible.

Un texte du modèle n'est jamais saisi à la main : on le relie à un champ du CV et l'aperçu affiche la valeur de ce champ. Une section répétée est un répéteur dont le nombre d'occurrences suit le CV.

### Les quatre états du Studio

- **squelette.** Les trois panneaux et la page A4 en gris à leur emplacement, jamais une page blanche, le temps du chargement du modèle.
- **vide.** Un modèle neuf : une page A4 sans bloc, et le panneau « Ajouter » mis en avant avec l'invitation « Ajoute ton premier bloc » ; le panneau Style invite à sélectionner un bloc. Un bloc sans champ lié le signale.
- **erreur.** Chargement impossible : message plein écran avec « Réessayer » et « Retour à l'application ». Enregistrement impossible : indicateur d'enregistrement en erreur avec « Réessayer », le travail local n'étant pas perdu. Modèle introuvable ou appartenant à un autre utilisateur : message et retour à `/modeles`.
- **succès.** Indicateur « Enregistré » après chaque modification ; « Publier pour moi » confirme par un toast bref avec un lien vers `/modeles`. Les actions Annuler et Rétablir restent disponibles à tout moment.

Un plafond atteint s'y présente comme ailleurs : créer un second modèle personnel en Gratuit, ou utiliser un bloc réservé à Pro, ouvre le plafond atteint avec « Plus tard » qui ramène au Studio, travail intact. La publication est pour soi ou pour la communauté : « Publier pour la communauté » demande un métier et un style, puis le modèle apparaît dans la galerie sous le nom de l'auteur, sans modération préalable.

### L'aller-retour

1. L'utilisateur est sur `/modeles` et choisit « Créer un modèle » ou « Ouvrir dans le Studio » sur un modèle personnel. Sur mobile, l'action mène au renvoi décrit plus haut.
2. Le Studio s'ouvre sur `/studio/[templateId]` en plein écran. L'utilisateur compose, teste sur les trois jeux d'aperçu, consulte la lisibilité pour les robots, puis « Publier pour moi » ou « Publier pour la communauté ».
3. « Retour à l'application » ramène à `/modeles`, où le modèle publié est dans la liste personnelle.
4. Depuis `/modeles` ou depuis l'éditeur de CV, « Appliquer à un CV » recompose un CV existant avec le modèle, sans perte de contenu, puis ouvre l'éditeur de ce CV.

## Surfaces publiques

La page `/<identifiant>` est hors de toute coque et hors authentification. Elle est en lecture seule et pensée d'abord pour le mobile ; elle est lisible aussi sur ordinateur et accessible au clavier. L'identifiant est généré, le candidat ne le choisit pas.

**Ce que la page contient.** Le profil issu du CV principal que le candidat a désigné, et un bouton de téléchargement du CV en PDF dont le rendu correspond à la page. **Ce qu'elle ne contient jamais :** l'email et le téléphone. Ils sont absents de la page et absents du PDF téléchargé depuis cette page. Il n'existe aucun contrôle, ni sur la page ni dans `/vitrine`, qui les révèle.

- **squelette.** Le profil en blocs gris le temps du chargement.
- **vide.** Sans objet pour une page en ligne : elle reflète le contenu du CV de base. Un CV de base sans contenu se met en page sans trou.
- **erreur.** Échec de chargement : message avec « Réessayer ». Échec du PDF : message sur place et « Réessayer ». Un identifiant inconnu ou celui d'un compte supprimé affiche une page introuvable, sans contenu.
- **succès.** Le PDF se télécharge ; chaque consultation augmente le compteur de vues du propriétaire.

**Hors ligne.** Quand l'interrupteur « Vitrine en ligne » est coupé, l'adresse affiche une page « profil privé » : un état normal et non une erreur. Elle ne montre aucun contenu du CV, utilise un ton neutre, n'affiche ni « Réessayer » ni code d'erreur, et ne distingue pas un profil privé d'un profil jamais mis en ligne.

Le bandeau de consentement aux cookies s'affiche à la première visite de la page publique. Les pages `/confidentialite` et `/conditions` sont publiques et liées depuis le pied de page.

## Les quatre états

Définition unique, reprise par chaque écran ci-dessus. Aucun écran n'affiche une page blanche ni une erreur technique brute.

| État | Définition | Règles |
|---|---|---|
| `squelette` | L'écran charge. | Forme grise du contenu attendu, à la même mise en page que le contenu final ; jamais une page blanche. La zone qui charge est seule en squelette : navigation et en-tête restent réels. |
| `vide` | Rien à montrer encore. | Une phrase qui dit pourquoi et un bouton qui invite à agir ; jamais une zone muette. Un filtre sans résultat est distinct d'un écran réellement vide et propose d'effacer le filtre. |
| `erreur` | Une opération a échoué. | Message explicite en français, sans trace technique, qui dit quoi faire ; **toujours un bouton « Réessayer »** pour une erreur qui n'est pas de saisie. L'erreur d'un bloc n'efface pas le reste de la page. La saisie de l'utilisateur n'est jamais perdue. |
| `succès` | Une action a réussi. | Toast bref ; avec une action « Annuler » quand l'action est réversible (suppression, archivage, mise hors ligne, passage d'une étape). Une action irréversible (suppression du compte) n'offre pas « Annuler ». |

Règles communes :

- Un état n'est jamais porté par la couleur seule : toute pastille et toute erreur portent un texte.
- Les valeurs qui changent sans rechargement (compteurs, scores, nombre de vues, badge) s'affichent en chiffres tabulaires.
- Les animations de transition d'état sont réduites ou supprimées quand l'utilisateur l'a demandé à son système, sans perte d'information.
- « Plafond atteint » et « au-delà du quota » ne sont pas des erreurs : ce sont des états normaux d'un droit, présentés avec une explication et une sortie, jamais en rouge d'échec.
- « Profil privé » est un état et pas une erreur : il n'a pas de « Réessayer ».

## Transitions

### Lot 05 : de la candidature au CV et à la lettre

| Départ | Action | Arrivée |
|---|---|---|
| Résultat de vérification (`/candidatures/[id]`) | « **Créer une version pour Acme** » | Éditeur de CV (`/cv/[id]`) sur la version fraîchement copiée du CV principal, nommée par défaut « Version pour Acme » et liée à la candidature. Le CV principal n'est pas modifié. Au plafond `resumeVersion.create`, le plafond atteint s'affiche à la place, « Plus tard » ramène à la candidature. |
| Résultat de vérification | « **Écrire la lettre** » | `/lettres/nouvelle` à l'étape « modèle ou page blanche », la candidature déjà sélectionnée et non redemandée. Au plafond `letter.create`, le plafond atteint s'affiche à la place. |
| Action de vérification | « **Corriger** » | Éditeur de CV, sur la section concernée par l'action, ouvert et défilé jusqu'à elle. |
| Éditeur de CV ouvert depuis « Corriger » | Retour à la candidature | `/candidatures/[id]` ; la vérification est relancée automatiquement et le score affiché a augmenté du gain annoncé pour l'action corrigée. Deux vérifications d'un contenu inchangé donnent le même score. |
| Espace candidature | Bouton principal selon le statut | À envoyer : « Envoyer » ; Envoyée : « Relancer » ; Entretien : « Préparer l'entretien » ; Offre : « Répondre » ; Refus : aucun bouton. Le changement de statut qui en résulte est immédiat et daté dans la frise. |

### Création et suivi

| Départ | Action | Arrivée |
|---|---|---|
| `/candidatures` | « Nouvelle candidature » | `/candidatures/nouvelle`, étape 1 |
| Étape 1 | Offre collée, « Continuer » | Étape 2, formulaire pré-rempli |
| Étape 1, lien illisible | Choisir de coller le texte | Étape 1 avec le texte, saisie conservée |
| Étape 2 | « Créer la candidature » | `/candidatures/[id]`, statut À envoyer, vérification affichée |
| `/candidatures` (tableau) | Glisser une carte vers une colonne | Statut changé, date dans la frise |
| `/candidatures` | Archiver | Retirée des vues courantes, toast « Annuler » |

### CV, lettres, vitrine, import

| Départ | Action | Arrivée |
|---|---|---|
| `/cv` | Ouvrir une carte ou une version | `/cv/[id]` |
| `/cv` ou accueil, mise en route | « Créer ton CV » | `/cv` pour partir de zéro, ou `/import-linkedin` |
| `/cv/[id]` (version) | « Mettre à jour depuis le principal » | Liste de sections à cocher, puis retour à l'éditeur avec les seules sections cochées reportées |
| `/cv/[id]` | Choisir un modèle | Le CV est recomposé avec ce modèle, sans perte de contenu |
| `/lettres/[id]` | « Enregistrer comme modèle » | Modèle de lettre créé dans l'onglet Modèles |
| Accueil, mise en route | « Obtenir ton lien de partage » | `/vitrine` |
| Accueil, mise en route | « Envoyer ta première candidature » | `/candidatures/nouvelle` |
| `/vitrine` | Interrupteur coupé | La page publique passe en « profil privé » |
| `/import-linkedin`, étape d'attente | « Me le rappeler plus tard » | Accueil ; carte de reprise et email du lendemain ramènent à l'étape de dépôt |
| `/import-linkedin`, vérification | Confirmer | CV créé, éditeur ouvert ; aucun CV n'existe avant cette confirmation |

### Droits

| Départ | Événement | Arrivée |
|---|---|---|
| Tout écran | Action au-delà d'un droit | Plafond atteint : « Passer à Pro » mène à `/abonnement`, « Plus tard » ramène à l'écran d'origine, sans perte |
| `/abonnement` | Paiement réussi | Écran de bienvenue Pro, puis retour à l'écran d'origine du plafond si l'utilisateur venait d'en rencontrer un |
| Tout écran | Fin d'abonnement | Plus rien n'est supprimé ; le surplus passe en « au-delà du quota », en lecture seule |

### Studio

| Départ | Action | Arrivée |
|---|---|---|
| `/modeles` | « Créer un modèle » ou « Ouvrir dans le Studio » | Studio (`/studio/[templateId]`) ; renvoi explicite sur mobile |
| Studio | « Publier pour moi » | Le modèle apparaît dans `/modeles` ; l'utilisateur reste dans le Studio |
| Studio | « Retour à l'application » | `/modeles` |
| Renvoi mobile | « Retour à l'application » | `/modeles` |
| `/modeles` ou éditeur de CV | « Appliquer à un CV » | Éditeur du CV recomposé |

### Compte

| Départ | Action | Arrivée |
|---|---|---|
| `/parametres/donnees` | Télécharger toutes mes données | Archive téléchargée, toast |
| `/parametres/donnees` | Supprimer le compte, après saisie exacte de l'email | Déconnexion, retour à `/connexion` |
| Tout écran `(app)` sans session | Ouverture directe | `/connexion`, puis retour à l'écran demandé |

## Navigation desktop et mobile

| Sujet | Desktop | Mobile |
|---|---|---|
| Navigation principale | Barre latérale fixe : Accueil, Candidatures, Mes CV, Lettres, Modèles, Ma vitrine ; en bas, Paramètres et compte | Barre basse de quatre entrées : Accueil, Candidatures, CV, Plus |
| Accès à Lettres, Modèles, Ma vitrine, Abonnement, Paramètres | Directement dans la barre latérale ou en bas | Par « Plus » |
| Badge d'actions à faire | Sur « Candidatures » dans la barre latérale | Sur « Candidatures » dans la barre basse |
| Éditeur de CV | Formulaire et aperçu côte à côte | Formulaire et aperçu en deux vues, avec bascule explicite entre elles |
| Tableau des candidatures | Colonnes par statut côte à côte, glisser-déposer | Colonnes défilant horizontalement ; le changement de statut reste possible depuis l'espace candidature sans glisser |
| Plafond atteint | Fenêtre centrée | Feuille plein largeur, mêmes deux sorties |
| Page publique | Lisible et accessible au clavier | Conçue d'abord pour ce format |
| Studio | Plein écran, trois panneaux | Aucune version : renvoi explicite |

**Repli des panneaux.** Les panneaux latéraux se replient quand la largeur manque : l'aperçu de l'éditeur de CV passe derrière une bascule, les détails d'une candidature s'empilent. Ce repli change la disposition, jamais ce qu'un écran offre : toute fonction reste accessible sur mobile.

**Écrans sans version mobile.** Le Studio, et lui seul. Tous les autres écrans de ce document sont utilisables sur ordinateur et sur mobile. La route du Studio, ouverte sur mobile, mène au renvoi explicite décrit dans la section « Studio ».

**Clavier et focus.** Toute fonction est utilisable au clavier avec un focus visible à chaque étape, sur les deux formats.
