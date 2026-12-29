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

## Traductions

Les textes sont regroupés dans `app/[lang]/dictionaries.ts`. Ajouter chaque
nouveau texte aux deux dictionnaires, puis le récupérer avec `getDictionary`.
Pour ajouter une langue, compléter le dictionnaire, la liste `locales` et le
sélecteur de langue dans `app/[lang]/layout.tsx`. Les routes préfixées par une
langue non prise en charge renvoient une erreur 404.
