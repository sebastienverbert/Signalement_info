# Signaler un souci | EHTL Informatique

Application web progressive (PWA) permettant aux enseignants de l'EHTL de signaler rapidement un incident matériel ou numérique en classe vers `informatique@ehtl.lu`.

## Développement local

```bash
npm install
npm run dev
```

## Vérification et compilation

```bash
npm run lint
npm run build
```

Le dossier généré pour le déploiement est `dist/`.

## Déploiement sur Vercel

Aucune variable d'environnement n'est requise pour cette application.

1. Poussez ce dépôt sur GitHub.
2. Sur [vercel.com](https://vercel.com), cliquez sur **Add New… → Project** et importez le dépôt GitHub.
3. Vercel détecte automatiquement Vite via `vercel.json` (`npm run build`, dossier `dist`).
4. Cliquez sur **Deploy**.
