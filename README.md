# Suivi de projets

Application de suivi de projets en cours de création. La base actuelle permet
d'afficher l'interface en français et en anglais ; les fonctionnalités de suivi
ne sont pas encore implémentées.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000. La racine redirige vers le français (`/fr`) ;
l'anglais est disponible sur `/en`.

Les pages sont une maquette : les données sont fictives, les formulaires sont
désactivés et il n'y a encore ni base de données ni authentification.

| Route (précédée de `/fr` ou `/en`) | Écran |
| --- | --- |
| `/connexion` | Identification |
| `/operations` | Opérations et budgets annuels |
| `/projets` | Projets groupés par opération |
| `/projets/[id]` | Tableau de bord du projet et devis |
| `/marches` | Liste des marchés et ajout |
| `/marches/[id]` | Synthèse du marché |
| `/marches/[id]/donnees` | Données et documents |
| `/marches/[id]/lots` | Lots, tranches et suivi comptable |
| `/import` | Import de la compta et écritures non rattachées |
| `/admin/utilisateurs` | Comptes et droits |

## Organisation

- `app/` : routes. Chaque `page.tsx` charge les données et affiche une scène.
- `scenes/` : le contenu de chaque écran.
- `components/layout/` : layout global, barre latérale, fil d'Ariane, onglets.
- `components/ui/` : composants réutilisables (tableau, drawer, Gantt, alertes…).
  Les ajouts et modifications s'ouvrent dans `Drawer`. Les couleurs, tirées du logo,
  sont définies dans `@theme` (`app/globals.css`).
- `lib/data/` : types, données fictives et accès aux données (`getDatabase`).
- `lib/calculs.ts` : règles de calcul du cahier des charges.
- `lib/i18n/` : traductions.

## Traductions

Ajouter chaque nouveau texte dans `lib/i18n/fr.ts` et `lib/i18n/en.ts`
(TypeScript signale les clés manquantes). Pour ajouter une langue, compléter
`lib/i18n/` et `components/layout/language-switcher.tsx`. Les routes préfixées
par une langue non prise en charge renvoient une erreur 404.
