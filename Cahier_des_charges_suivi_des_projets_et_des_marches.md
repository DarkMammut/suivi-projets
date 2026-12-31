## Cahier des charges : suivi des projets et des marchés

Document destiné au développeur · version de travail du 30 décembre 2026

### 1. Objectif et contexte

Créer un outil interne de suivi des opérations, projets et marchés
publics, qui remplace ou complète des tableaux Excel de suivi.

L'application doit permettre de :

suivre les projets par opération, avec leurs budgets annuels et leurs
devis ;

enregistrer les marchés, leurs lots et tranches, et leurs avenants ;

suivre les engagements, les factures et les retenues de garantie (RG),
et éditer les courriers de libération ;

visualiser l'avancement sur des diagrammes de Gantt ;

importer la comptabilité (factures et règlements) ;

suivre les pièces à fournir, les renommer et les ranger sur le disque
partagé ;

gérer des comptes avec des droits différents ;

exporter les données en Excel et en PDF.

Hiérarchie des données : opération → projet → marché → composante →
avenant. Une composante est un lot, une tranche ou la totalité d'un
marché. Un engagement comptable concerne un seul fournisseur et peut
couvrir une ou plusieurs composantes. Les écritures se rattachent à un
engagement, puis aux composantes.

### 2. Cadre technique

Application : Next.js (nouveau projet).

Base de données : SQLite, à partir du modèle DrawDB (fichier
BDD_Outil_Marchés.json, à joindre à ce document). La section 5 liste les
modifications ; la table phase devient composante.

Première étape : une démonstration sur un seul poste, sans le serveur,
avec la base en local.

Ensuite : installation sur le serveur allumé en permanence qui héberge
le disque partagé (Docker envisagé). Les postes y accèdent par le
navigateur.

Important : ne pas faire ouvrir le fichier SQLite par plusieurs postes à
travers le partage réseau (risque de corruption). Seule l'application
installée sur le serveur lit et écrit dans la base.

### 3. Écrans

Un fil d'Ariane (Opération \> Projet \> Marché) figure sur les pages de
détail. Les trois onglets du marché partagent un même layout.tsx
(en-tête et navigation).

#### 3.1 Liste des projets

Un sélecteur d'année, puis un bloc par opération : numéro, intitulé,
budget, prévu et réalisé de l'année, avec les écarts par rapport au
budget.

Le montant contractualisé est affiché à part, toutes années confondues.

Dans chaque bloc, la liste des projets : intitulé, statut sous forme
d'étiquette, prévu et réalisé de l'année, contractualisé.

Une ligne « Hors marché » pour les écritures de l'opération qui ne sont
rattachées à aucun marché.

Filtres par statut, recherche par intitulé ou numéro.

Un clic sur un projet ouvre son tableau de bord.

#### 3.2 Tableau de bord du projet

En-tête : intitulé, description, opération, statut.

Chiffres clés : prévu (total et par année, déduit des devis),
contractualisé, mandaté, reste à mandater.

Gantt : une barre par marché.

Liste des marchés (numéro, intitulé, statut, dates, montant actualisé,
mandaté), cliquable.

Liste des devis : fournisseur, objet, date, montants HT et TTC,
répartition par année, statut (reçu, retenu, refusé), fichier joint.
Ajout et modification possibles.

Alertes : pièces obligatoires manquantes, dates dépassées, dépassement
du prévu, garantie à libérer.

#### 3.3 Marché, onglet 1 : synthèse

Tableau de bord sur le même modèle que le projet : chiffres clés,
alertes et Gantt des lots et tranches.

#### 3.4 Marché, onglet 2 : données et documents

Fiche modifiable : numéro, intitulé, année, type, nature, procédure,
description, montant TTC, dates, numéro de marché en comptabilité.

Liste des pièces attendues avec leur statut (manquante ou fournie), leur
date et le bouton de dépôt.

Les pièces des avenants sont listées sous chaque avenant.

#### 3.5 Marché, onglet 3 : lots, tranches et suivi comptable

Une ligne par composante : type, titulaire, montant initial, avenants,
montant actualisé, mandaté, reste, garantie et date de libération.

Chaque ligne se déplie pour afficher ses avenants, ses engagements
(numéro, fournisseur, montant) et leurs écritures.

Ajout et modification des composantes, avenants et engagements ;
répartition d'un engagement ou d'une écriture entre plusieurs
composantes.

Génération du document de libération de la garantie, proposé à
l'échéance.

### 4. Règles de calcul

Les totaux sont calculés à l'affichage et ne sont pas enregistrés en
base.

Le terme « engagé » est réservé aux engagements comptables, pour ne pas
le confondre avec le montant contractualisé.

marche.montant_ttc est le montant initial du marché. Alerter si la somme
des composantes s'en écarte.

Si un lot est découpé en tranches, seules les tranches portent des
montants, pour éviter de compter deux fois.

Alerter si les engagements d'une composante dépassent son montant
actualisé.

Hypothèse à vérifier : avenant.montant est un écart TTC, positif ou
négatif, et non le nouveau total.

#### Retenue de garantie

Chaque composante indique son type de garantie :

Caution bancaire (le cas indiqué ici) ou garantie à première demande :
la banque garantit la somme, rien n'est retenu sur les mandats. Le
document à générer est une mainlevée adressée à la banque, avec copie au
titulaire.

Retenue de garantie : une partie de chaque paiement est conservée. Le
document à générer libère le versement au titulaire.

Règles communes :

Taux : 5 % du montant TTC, avenants compris (modifiable, car c'est un
plafond).

Échéance : 1 an après la date de réception. La libération intervient au
plus tard un mois après la fin du délai de garantie.

Des réserves notifiées et non levées bloquent la libération.

Alerte 30 jours avant l'échéance (proposition), avec le document prêt à
générer.

#### Statuts

Pour un marché :

À venir : date de début future.

Terminé : date de fin passée.

En cours : dans les autres cas.

Suspendu ou Abandonné : saisi à la main, prioritaire sur le calcul.

Pour un projet : « À venir » s'il n'a aucun marché ou seulement des
marchés à venir, « Terminé » si tous ses marchés sont terminés, « En
cours » sinon. La saisie manuelle reste prioritaire.

### 5. Modifications à apporter à la base

Activer aussi les clés étrangères dans SQLite (PRAGMA foreign_keys =
ON).

### 6. Comptes et droits

Trois rôles :

Les droits sont vérifiés côté serveur à chaque action, et pas seulement
en masquant des boutons. Les mots de passe ne sont jamais enregistrés en
clair.

### 7. Import de la comptabilité

Charger le fichier exporté de Corail (Cosoluce) dans staging_compta.

Contrôler les colonnes et les formats, puis afficher un résumé avant
validation.

Rattacher chaque écriture à un engagement par son numéro et son
exercice.

Si l'engagement couvre une seule composante, l'affecter automatiquement.
Sinon, proposer celle du champ Lot, ou demander une répartition
manuelle.

À défaut d'engagement, rattacher au marché par numero_marche_compta.

Sinon, laisser l'écriture non rattachée et l'afficher sur /import.

Cas particuliers de la compta :

Annulation : mandat n° 0, bordereau n° 0, montant négatif. L'importer
telle quelle, elle se déduit des totaux.

Rejet de la trésorerie : le mandat passe à 0 et un autre est émis. La
ligne existante doit être mise à jour, et non dupliquée.

Un même fichier importé deux fois ne doit créer aucun doublon, et les
rattachements manuels doivent être conservés. Les numéros de mandat et
de bordereau ne suffisent pas à identifier une annulation. La clé
d'unicité est donc à définir sur un export réel (exercice, mandat,
bordereau, article, engagement, puis montant, tiers et objet pour les
annulations).

### 8. Documents

La table type_document définit les pièces attendues et leur caractère
obligatoire.

À la création d'un marché ou d'un avenant, créer les lignes de pièces
attendues avec le statut « manquante ».

Au dépôt, renommer le fichier et le copier sur le disque partagé.
Proposition : Opération/Projet/Marché/, avec un nom du type
NumeroMarche_CodePiece_AAAA-MM-JJ.pdf.

Enregistrer en base le chemin relatif, pour pouvoir déplacer le dossier
racine.

Ne jamais écraser un fichier existant sans confirmation.

### 9. Ordre de réalisation

Base et comptes : modèle corrigé, migrations, connexion, rôles et
données fictives.

Liste des projets avec les montants et les statuts. À faire valider
avant de poursuivre.

Tableau de bord du projet, devis et Gantt.

Pages marché : les trois onglets et la saisie.

Import de la compta.

Documents et courriers de RG.

Installation sur le serveur et sauvegardes automatiques.

Exports Excel et PDF : contenu à définir plus tard.

### 10. Critères de validation

Les totaux d'une opération, année par année, correspondent à ceux des
tableaux Excel et de la compta sur un jeu d'essai.

Un n° d'engagement commençant par zéro est correctement rattaché.

Un second import du même fichier ne change aucun total.

Un compte Lecteur ne peut rien modifier.

Une pièce obligatoire manquante apparaît dans les alertes.

La sauvegarde de la base a été restaurée au moins une fois avec succès.

Cas à tester également : une annulation, un mandat rejeté puis refait,
et un engagement couvrant deux lots.

### 11. Points restant à confirmer

Corail conserve-t-il le même numéro quand un engagement est repris
l'année suivante ? À vérifier sur deux exports.

Seuls les devis retenus comptent-ils dans le prévu ?

Un engagement couvre-t-il toujours des composantes d'un même marché ?

Vérifier dans les pièces des marchés s'il s'agit bien d'une caution
bancaire et non d'une retenue sur les paiements.

Quel modèle de courrier utiliser pour la libération de la garantie ?

| Route \| Contenu \|

| --- \| --- \|

| /connexion \| Identification \|

| /projets \| Projets groupés par opération \|

| /projets/\[id\] \| Tableau de bord du projet et devis \|

| /marches/\[id\] \| Onglet 1 : synthèse du marché \|

| /marches/\[id\]/donnees \| Onglet 2 : données et documents \|

| /marches/\[id\]/lots \| Onglet 3 : lots, tranches et suivi comptable
  \|

| /import \| Import de la compta et écritures non rattachées \|

| /admin/utilisateurs \| Comptes et droits \|

| Montant \| Calcul \|

| --- \| --- \|

| Budget de l'année \| budget_operation.montant, saisi à la main \|

| Prévu de l'année \| Somme des devis_annee.montant de l'année, pour les
  devis retenus \|

| Contractualisé \| Montants initiaux des composantes + avenants \|

| Réalisé d'une opération \| Somme des ecriture.total_ttc de l'exercice,
  avec ecriture.operation = operation.numero (annulations comprises) \|

| Réalisé d'un projet ou marché \| Somme des écritures rattachées à ses
  marchés \|

| Reste à mandater \| Contractualisé − réalisé toutes années \|

| Élément \| Modification \|

| --- \| --- \|

| phase → composante \| Renommer. Champ type : global, lot, tranche
  ferme, tranche optionnelle. Ajouter parent_id (facultatif, tranche
  d'un lot), date_reception. fournisseur_id désigne le titulaire \|

| Garantie (sur composante) \| Remplacer rg et caution par
  type_garantie, taux_garantie (5 par défaut), organisme_garant,
  date_levee_reserves, date_liberation ; le montant est calculé \|

| engagement (nouvelle) \| fournisseur_id (un seul), numero (texte),
  exercice, montant_ttc. Remplace phase.numero_engagement \|

| engagement_composante (nouvelle) \| engagement_id, composante_id,
  montant_ttc : un engagement peut couvrir plusieurs composantes \|

| avenant \| phase_id devient composante_id \|

| ecriture \| Remplacer phase_id par engagement_id ; ajouter exercice \|

| ecriture_composante (nouvelle) \| ecriture_id, composante_id,
  montant_ttc : répartition d'une écriture \|

| budget_operation (nouvelle) \| operation_id, annee, montant, unique
  par opération et année. Remplace operation.budget \|

| devis (nouvelle) \| projet_id, marche_id (facultatif), fournisseur_id,
  numero, objet, date_devis, montant_ht, montant_ttc, statut, url,
  nom_fichier \|

| devis_annee (nouvelle) \| devis_id, annee, montant : répartition du
  devis pour le prévu annuel \|

| utilisateur (nouvelle) \| nom, identifiant, mot_de_passe_hash, role,
  actif \|

| projet, marche \| Ajouter statut_manuel \|

| fournisseur \| Ajouter l'adresse (nécessaire aux courriers) \|

| staging_compta \| Passer N° Engagement en texte pour conserver les
  zéros de tête \|

| Tous les montants \| Stocker en centimes (INTEGER) \|

| Rôle \| Droits \|

| --- \| --- \|

| Administrateur \| Tout, dont les comptes et les paramètres \|

| Gestionnaire \| Saisie, modification, import et dépôt de pièces \|

| Lecteur \| Consultation et exports \|
