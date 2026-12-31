// Joue une vraie mise à jour : vieillit l'application installée, sert la version neuve en local,
// lance Établi sans droits d'administrateur, puis vérifie que les fichiers ont été remplacés.
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const rcedit = createRequire(join(process.env.OUTILS_DIR, 'x.js'))('rcedit');
const setup = process.argv[2], ancien = process.argv[3], pause = (ms) => new Promise((r) => setTimeout(r, ms));
const dossier = join(process.env.LOCALAPPDATA, 'Programs', 'Etabli'), PORT = 8099;
// Windows retient le dossier de la dernière installation : on impose donc le dossier habituel.
const args = [`/DIR=${dossier}`, '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/MERGETASKS=!runcode'];
const installer = (f) => { if (spawnSync(f, args, { stdio: 'inherit' }).status !== 0) throw new Error('Installation impossible : ' + f); };
const versionLancee = () => spawnSync('cmd', ['/c', join(dossier, 'bin', 'etabli.cmd'), '--version'], { encoding: 'utf8' }).stdout;
// 1. Passage à la main depuis la version publiée, comme le feront les premiers utilisateurs.
if (ancien) { installer(ancien); console.log('ancienne version publiée :', versionLancee().split(/\s+/).join(' ')); }
installer(setup);
// L'application est rangée dans un dossier qui porte le début du numéro de commit.
const version = JSON.parse(readFileSync('package.json', 'utf8')).version;
const NEUF = readdirSync(dossier).find((d) => /^[0-9a-f]{10}$/.test(d) && existsSync(join(dossier, d, 'resources/app/product.json')));
if (!NEUF) throw new Error('Dossier de version introuvable : ' + readdirSync(dossier).join(' '));
let app = join(dossier, NEUF, 'resources', 'app');
const lire = (f) => JSON.parse(readFileSync(join(app, f), 'utf8'));
const commit = lire('product.json').commit, adresse = lire('product.json').updateUrl;
if (!versionLancee().includes(version)) throw new Error('La version installée ne répond pas');
if (existsSync(join(dossier, 'resources'))) throw new Error('Les fichiers de l’ancienne version sont restés');
console.log('version neuve :', version, commit, '| adresse :', adresse, '| cible :', lire('product.json').target);

const VIEUX = '0'.repeat(40), vieilleVersion = version.replace(/\d+$/, '1');
// 2. Vieillir l'installation : autre dossier, autre commit, autre numéro.
const VIEUX_DOSSIER = VIEUX.slice(0, 10);
renameSync(join(dossier, NEUF), join(dossier, VIEUX_DOSSIER)); app = join(dossier, VIEUX_DOSSIER, 'resources', 'app');
await rcedit(join(dossier, 'Etabli.exe'), { 'resource-string': { 2: VIEUX_DOSSIER } });
for (const f of ['bin/etabli.cmd', 'bin/etabli', 'Etabli.VisualElementsManifest.xml']) { const c = join(dossier, f); if (existsSync(c)) writeFileSync(c, readFileSync(c, 'utf8').replaceAll(commit, VIEUX).replaceAll(NEUF, VIEUX_DOSSIER)); }
let touches = 0;
const vieillir = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'extensions') vieillir(f); } else if (/\.(js|json)$/.test(e.name) && statSync(f).size < 60e6) { const t = readFileSync(f, 'utf8'), u = t.replaceAll(commit, VIEUX).replaceAll(adresse, `http://127.0.0.1:${PORT}`).replaceAll(`"${version}"`, `"${vieilleVersion}"`); if (u !== t) { writeFileSync(f, u); touches++; } } } };
vieillir(app);
console.log('version vieillie :', vieilleVersion, '|', touches, 'fichiers modifiés');
if (lire('product.json').commit !== VIEUX || !versionLancee().includes(vieilleVersion)) throw new Error('La version n’a pas été vieillie');

const sha256hash = createHash('sha256').update(readFileSync(setup)).digest('hex');
const demandes = [];
const serveur = createServer((q, r) => {
  demandes.push(q.url); console.log('demande :', q.url);
  if (q.url === '/win32-x64-user.json') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify({ version: commit, productVersion: version, timestamp: Date.now(), url: `http://127.0.0.1:${PORT}/setup.exe`, sha256hash })); }
  if (q.url === '/setup.exe') { r.setHeader('content-length', statSync(setup).size); return createReadStream(setup).pipe(r); }
  r.statusCode = 404; r.end();
}).listen(PORT, '127.0.0.1');

const donnees = join(tmpdir(), 'maj-donnees'); mkdirSync(join(donnees, 'User'), { recursive: true });
writeFileSync(join(donnees, 'User', 'settings.json'), JSON.stringify({ 'workbench.startupEditor': 'none', 'security.workspace.trust.enabled': false }));
// Niveau 0x20000 : utilisateur ordinaire. En administrateur, Établi désactive volontairement les mises à jour.
const lanceur = join(tmpdir(), 'lancer-etabli.cmd');
writeFileSync(lanceur, `@start "" "${join(dossier, 'Etabli.exe')}" "--user-data-dir=${donnees}" --skip-welcome --log=trace\r\n`);
const lancement = spawnSync('runas', ['/trustlevel:0x20000', lanceur], { encoding: 'latin1' });
console.log('lancement :', lancement.status, lancement.stdout, lancement.stderr);

const cache = join(tmpdir(), 'etabli-stable-user-x64'), journal = () => { const l = join(donnees, 'logs'); if (!existsSync(l)) return; for (const d of readdirSync(l)) { const f = join(l, d, 'main.log'); if (existsSync(f)) console.log(readFileSync(f, 'utf8').split('\n').filter((x) => /update|error/i.test(x) && !/setState updating/.test(x)).slice(-40).join('\n')); } };
const diagnostic = () => {
  for (const f of readdirSync(tmpdir())) if (/^Setup Log|inno-updater/i.test(f)) console.log(`--- ${f}\n` + readFileSync(join(tmpdir(), f), 'utf8').split('\n').filter((x) => !/^\S+ \S+\s+(-- File entry|Dest filename|Time stamp|Installing the file|Successfully installed|Dest file|Existing file|Creating directory|Version of|Non-default)/.test(x)).slice(-30).join('\n'));
  console.log(spawnSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.Name -match 'Etabli|CodeSetup|inno' } | ForEach-Object { \"$($_.ProcessId) <- $($_.ParentProcessId) $($_.Name) $($_.CommandLine)\" }; Get-Process | Where-Object MainWindowTitle | ForEach-Object { \"fenêtre : $($_.Name) | $($_.MainWindowTitle)\" }"], { encoding: 'utf8' }).stdout);
  console.log(readdirSync(dossier).join(' '));
};
const attendre = async (quoi, test, s) => { for (let i = 0; i < s; i++) { if (test()) { console.log('OK :', quoi); return; } await pause(1000); } journal(); diagnostic(); console.log('cache :', existsSync(cache) ? readdirSync(cache) : 'absent'); throw new Error('Délai dépassé : ' + quoi); };
await attendre('Établi interroge le fichier d’annonce', () => demandes.includes('/win32-x64-user.json'), 120);
await attendre('téléchargement et contrôle de l’empreinte', () => existsSync(cache) && readdirSync(cache).some((f) => f.endsWith(`${commit}.exe`)), 120);
await attendre('nouvelle version prête en arrière-plan', () => existsSync(join(dossier, 'updating_version')), 420);
await pause(5000);
spawnSync('taskkill', ['/IM', 'Etabli.exe'], { stdio: 'inherit' }); // fermeture normale, comme un clic sur la croix
app = join(dossier, NEUF, 'resources', 'app');
await attendre('fichiers remplacés après fermeture', () => !existsSync(join(dossier, 'updating_version')) && !existsSync(join(dossier, 'new_Etabli.exe')), 180);
await pause(3000);
const v = versionLancee(); console.log(v);
if (!v.includes(version) || !v.includes(commit)) { diagnostic(); throw new Error('La version relancée n’est pas la bonne'); }
console.log(spawnSync('runas', ['/trustlevel:0x20000', lanceur], { encoding: 'latin1' }).status === 0 ? 'relancé' : 'relance impossible');
await attendre('ancienne version effacée au lancement suivant', () => !existsSync(join(dossier, VIEUX_DOSSIER)), 150);
spawnSync('taskkill', ['/F', '/IM', 'Etabli.exe']);
console.log('Mise à jour automatique : réussie');
serveur.close(); process.exit(0);
