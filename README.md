# Établi

Éditeur de code basé sur [Code - OSS](https://github.com/microsoft/vscode) 1.151.1, avec son propre nom, son icône, ses thèmes et le catalogue d'extensions [Open VSX](https://open-vsx.org).

Établi est un projet indépendant. Il n'est ni affilié à Microsoft, ni approuvé par Microsoft.

## Lancer depuis les sources

Il faut Node.js (version dans `.nvmrc`), pnpm (`corepack enable`), Python 3, Git et un compilateur C++.
Détails par système : [guide de compilation amont](https://github.com/microsoft/vscode/wiki/How-to-Contribute).

```bash
pnpm install
pnpm run compile
./scripts/code.sh        # Windows : .\scripts\code.bat
./scripts/code-web.sh    # version navigateur
```

Créer l'application : `pnpm run gulp vscode-win32-x64`, `vscode-darwin-arm64` ou `vscode-linux-x64`.

### Compilation automatique

Le workflow « Installeur Windows » (onglet Actions) compile l'application, teste l'installation et fournit `Etabli-Code-Setup-x.y.z.exe`. Lancez-le à la main, ou en poussant une étiquette `v*`.

### Publier le site et l'installeur

Une seule fois : Settings, Pages, Source = « GitHub Actions ». Ensuite, onglet Actions, « Publier », « Run workflow » : l'installeur part dans les Releases et le site est mis en ligne. Le site se modifie dans `site/construire.py`.

Si vous empaquetez l'application à la main, lancez d'abord `node marque/retirer-copilot.mjs`.

## Ce qui change par rapport à Code - OSS

- Nom, identifiants et dossiers de données propres : Établi cohabite avec un VS Code déjà installé.
- Icône, filigrane et images d'installeur originaux ; thèmes « Établi Nuit » et « Établi Jour » par défaut.
- Catalogue Open VSX, car celui de Microsoft est réservé à ses produits.
- GitHub Copilot absent de l'installeur, car sa licence interdit de le redistribuer.
- Signature des extensions non vérifiée : le module nécessaire est réservé à Microsoft.
- Workflows GitHub internes à Microsoft retirés.

Le nom technique est « Etabli », sans accent, car il sert de nom de fichier et d'exécutable.

## Changer la marque ou suivre une nouvelle version

Tout est dans `marque/` : l'icône (`icone.svg`) et le script (`appliquer.py`, avec Pillow et `rsvg-convert`).
Après avoir récupéré une nouvelle version amont, relancez `python3 marque/appliquer.py`.

## Publier une nouvelle version

1. Augmentez `revision` dans `marque/version.json` et lancez `python3 marque/appliquer.py`. `1.151.1` révision 2 donne `1.151.102`.
2. Lancez « Installeur Windows », qui joue aussi une vraie mise à jour, puis « Publier ».
3. Les copies installées lisent `maj/win32-x64-user.json` sur le site, téléchargent l'installeur et proposent de redémarrer.

Ne renommez pas le dépôt : l'adresse du site changerait et les copies déjà installées ne trouveraient plus leurs mises à jour.

## Licence

MIT. La notice d'origine de Microsoft est conservée dans `LICENSE.txt`, celles des composants tiers dans `ThirdPartyNotices.txt`.
