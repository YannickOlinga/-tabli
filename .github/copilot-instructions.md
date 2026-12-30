# Établi : consignes pour les assistants de code

- Établi est un fork de Code - OSS. Gardez les changements par rapport à l'amont petits et regroupés.
- Toute la marque (nom, icônes, thèmes, identifiants, textes) passe par `marque/appliquer.py`. Ne modifiez pas ces fichiers à la main.
- Ne touchez jamais à `LICENSE.txt`, à `ThirdPartyNotices.txt`, ni aux en-têtes de licence.
- Le code TypeScript principal est dans `src/vs`, les extensions intégrées dans `extensions`.
- Installez les dépendances avec `pnpm install` à la racine, sans modifier les fichiers `pnpm-lock.yaml`.
