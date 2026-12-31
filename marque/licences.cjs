// Contrôle des licences de l'application installée. Échoue si un composant n'est pas clairement libre.
const { createRequire } = require('module'), fs = require('fs'), path = require('path');
const asar = createRequire(path.join(process.env.OUTILS_DIR || process.cwd(), 'x.js'))('@electron/asar');
const racine = process.argv[2], vus = new Map();
const LIBRE = /\b(MIT|MIT-0|ISC|0BSD|BSD(-\d-Clause)?|Apache( License)?[- ,v]*2(\.0)?|CC0-1\.0|CC-BY-[34]\.0|Unlicense|BlueOak-1\.0\.0|Python-2\.0|WTFPL|Zlib|MPL-2\.0|LGPL-[23](\.\d)?\+?|LGPL-3\.0-or-later)\b/i;
// Paquets sans champ « license », vérifiés à la main : ajouter ici le nom et la raison.
const VERIFIES = {
  elkjs: 'Eclipse Public License 2.0, libre',
  khroma: 'licence MIT, fichier « license » du paquet',
  keytar: 'substitut du dépôt Code - OSS (extensions/microsoft-authentication/packageMocks), MIT',
};
const examiner = (texte, ou) => {
  let p; try { p = JSON.parse(texte); } catch { return; }
  if (!p.name || !p.version || (p.name === 'etabli' || /^(code-oss-dev|Etabli)$/.test(p.name))) return;
  const l = typeof p.license === 'string' ? p.license : JSON.stringify(p.license ?? p.licenses ?? '');
  if (!vus.has(p.name)) vus.set(p.name, { l, ou });
};
const parcourir = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) parcourir(f); else if (e.name === 'package.json') examiner(fs.readFileSync(f, 'utf8'), f); else if (e.name === 'node_modules.asar') for (const x of asar.listPackage(f)) if (/[\\/]package\.json$/.test(x)) { try { examiner(asar.extractFile(f, x.replace(/^[\\/]/, '')).toString(), x); } catch { /* fichier laissé hors de l'archive : vu sur le disque */ } } } };
parcourir(racine);
const douteux = [...vus].filter(([n, { l }]) => !LIBRE.test(l) && !VERIFIES[n]);
console.log(`${vus.size} composants examinés`);
if (fs.readdirSync(racine).length && /extensions[\\/]copilot/.test([...vus.values()].map((x) => x.ou).join('\n'))) douteux.push(['copilot', { l: 'extension GitHub Copilot encore présente', ou: '' }]);
for (const [n, { l, ou }] of douteux) console.log(`À VÉRIFIER  ${n}  licence=${l || '(absente)'}  ${ou}`);
process.exit(douteux.length ? 1 : 0);
