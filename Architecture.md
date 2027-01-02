# Architecture – Application de suivi des projets et des marchés

## 1\. Présentation

Application métier centralisée permettant le suivi des projets, des opérations budgétaires (OP), des marchés et des documents associés.

L'application est destinée à être utilisée sur **5 à 15 postes Windows**, avec un serveur physique hébergeant l'ensemble des services.

**Objectifs :**

- Architecture simple et évolutive.
- Développement et tests indépendants de la production.
- Déploiement et mises à jour centralisés.
- Aucun abonnement logiciel obligatoire.
- Sauvegarde et sécurisation des données.

## 2\. Stack technique

| Composant | Technologie | Rôle |
| --- | --- | --- |
| Frontend | Next.js / React | Interface utilisateur |
| Backend | Node.js / NestJS | API et logique métier |
| Langage | TypeScript | Typage |
| ORM | Prisma | Accès à la base de données |
| Base de données | PostgreSQL | Stockage des données |
| Application desktop | Electron | Application Windows |
| Packaging | Electron Builder | Installation et mises à jour |
| CSS | Tailwind CSS | Interface graphique |
| Versionnement | Git / GitHub | Gestion du code |
| CI/CD | GitHub Actions | Tests et compilation |
| Déploiement | PowerShell | Installation et mises à jour |
| Services Windows | WinSW | Exécution en arrière-plan |

## 3\. Organisation des dépôts

Le projet est organisé en trois dépôts Git indépendants.

### `application-client`

Frontend Next.js et application Electron.

Contient :

- Pages et composants React.
- Navigation et interfaces métier.
- Services de communication avec l'API.
- Configuration Electron.
- Packaging et mise à jour Windows.

### `application-api`

Backend Node.js avec NestJS et Prisma.

Contient :

- API REST.
- Authentification et gestion des utilisateurs.
- Logique métier.
- Gestion des projets, OP et marchés.
- Gestion des documents.
- Modèles de données et migrations Prisma.
- Tests backend.

### `application-deployment`

Scripts et configurations d'exploitation.

Contient :

- Installation du serveur.
- Configuration des services Windows.
- Déploiement frontend et backend.
- Gestion des versions.
- Sauvegardes et restaurations.
- Vérification de disponibilité des services.

## 4\. Architecture technique

### Production

``` text
POSTES UTILISATEURS WINDOWS
│
└── Electron
      │
      ▼
SERVEUR PHYSIQUE WINDOWS
│
├── Next.js
│     └── Interface utilisateur
│
├── NestJS / Node.js
│     └── API REST
│
├── PostgreSQL
│     └── Base de données
│
└── Stockage fichiers
      └── Documents et pièces jointes
```

Les postes utilisateurs communiquent exclusivement avec le serveur via HTTPS. Aucun accès direct à la base de données n'est autorisé depuis les postes clients.

### Développement

``` text
PC DE DÉVELOPPEMENT
│
├── Next.js       → localhost:3000
├── NestJS        → localhost:4000
├── PostgreSQL    → localhost:5432
└── Electron      → Application de test
```

La base de données de développement est indépendante de la production.

## 5\. Workflow de développement

1. Cloner les trois dépôts.
2. Installer les dépendances.
3. Démarrer PostgreSQL en local (Docker recommandé).
4. Démarrer le backend NestJS.
5. Démarrer le frontend Next.js.
6. Tester l'application dans le navigateur ou Electron.
7. Exécuter les tests automatisés.
8. Envoyer les modifications sur GitHub.

### Branches Git

| Branche | Utilisation |
| --- | --- |
| `main` | Versions validées pour la production |
| `develop` | Développement intégré |
| `feature/*` | Nouvelles fonctionnalités |
| `fix/*` | Corrections |
| `hotfix/*` | Corrections urgentes |

## 6\. Déploiement

Les versions sont publiées sur GitHub après validation.

GitHub Actions assure :

- Vérification du code.
- Tests automatisés.
- Compilation.
- Génération des livrables.

Le déploiement en production est déclenché manuellement par un administrateur à l'aide de scripts PowerShell.

### Étapes de déploiement

1. Récupération des livrables GitHub.
2. Sauvegarde de la base de données et des fichiers.
3. Préparation de la nouvelle version.
4. Exécution des migrations Prisma.
5. Redémarrage des services.
6. Vérification du bon fonctionnement.
7. Conservation de l'ancienne version pour retour arrière.

## 7\. Gestion des mises à jour

| Élément modifié | Action nécessaire |
| --- | --- |
| Next.js | Déploiement sur le serveur |
| NestJS | Déploiement sur le serveur |
| Schéma PostgreSQL | Migration Prisma |
| Electron | Mise à jour des postes utilisateurs |

Les mises à jour du frontend et du backend sont centralisées. Les postes utilisateurs n'ont donc pas besoin d'être réinstallés à chaque évolution de l'application.

## 8\. Bonnes pratiques

- Ne jamais développer directement sur la production.
- Ne jamais versionner les mots de passe ou fichiers `.env`.
- Ne jamais stocker les données réelles dans Git.
- Toujours versionner les migrations de base de données.
- Effectuer une sauvegarde avant chaque déploiement.
- Tester régulièrement les restaurations.
- Conserver les anciennes versions applicatives.
- Vérifier le bon fonctionnement après chaque mise à jour.
- Séparer les données utilisateurs du code applicatif.
- Ne jamais exposer PostgreSQL directement au réseau utilisateur.

## 9\. Environnements

| Environnement | Utilisation |
| --- | --- |
| Développement | Développement et tests locaux |
| Recette | Validation avant mise en production |
| Production | Utilisation quotidienne |

## 10\. Objectif final

Disposer d'une application Windows centralisée, maintenable et évolutive, avec un développement local, des tests automatisés et des déploiements contrôlés sur un serveur physique.

**Principe fondamental :** le code est versionné sur GitHub, les tests sont réalisés en local, les données sont conservées sur le serveur et les mises à jour sont maîtrisées par l'administrateur.