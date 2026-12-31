// À lancer après « pnpm install » et avant l'empaquetage : remplace le module non redistribuable.
import { mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ici = dirname(fileURLToPath(import.meta.url)), lien = join(ici, '..', 'node_modules', '@vscode', 'copilot-api');
if (!existsSync(lien)) { console.log('Module absent, rien à faire'); process.exit(0); }
const dossier = realpathSync(lien), { version } = JSON.parse(readFileSync(join(dossier, 'package.json'), 'utf8'));
rmSync(dossier, { recursive: true, force: true }); // supprimer puis recréer : les fichiers sont liés au cache de pnpm
mkdirSync(join(dossier, 'dist'), { recursive: true });
writeFileSync(join(dossier, 'dist', 'index.js'), readFileSync(join(ici, 'substituts', 'copilot-api.js')));
writeFileSync(join(dossier, 'package.json'), JSON.stringify({ name: '@vscode/copilot-api', version, description: 'Substitut d’Établi', type: 'module', main: './dist/index.js', exports: './dist/index.js', license: 'MIT' }, null, 2));
console.log('Substitut installé dans', dossier);
