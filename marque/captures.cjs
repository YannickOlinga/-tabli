// Pilote la vraie fenêtre d'Établi et enregistre les captures du site.
const { createRequire } = require('module');
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + '/x.js' : __filename)('playwright-core');
const sortie = process.argv[2], pause = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let b;
  for (let i = 0; i < 60 && !b; i++) { try { b = await chromium.connectOverCDP('http://127.0.0.1:9333'); } catch { await pause(1000); } }
  if (!b) throw new Error('Établi n’a pas démarré');
  let g;
  for (let i = 0; i < 60 && !g; i++) { g = b.contexts().flatMap((c) => c.pages()).find((p) => /workbench/.test(p.url())); if (!g) await pause(1000); }
  await g.waitForSelector('.monaco-workbench .part.editor', { timeout: 90000 });
  const cdp = await g.context().newCDPSession(g);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1360, height: 860, deviceScaleFactor: 2, mobile: false });
  await pause(12000);
  const k = async (t, ms = 900) => { await g.keyboard.press(t); await pause(ms); };
  const ouvrir = async (n) => { await k('Control+P'); await g.keyboard.type(n, { delay: 25 }); await pause(1500); await k('Enter', 2500); };
  const cmd = async (n) => { await k('F1'); await g.keyboard.type(n, { delay: 20 }); await pause(1500); await k('Enter', 2500); };
  const photo = async (n) => { const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' }); require('fs').writeFileSync(`${sortie}/${n}.png`, Buffer.from(data, 'base64')); console.log('capture', n); };
  console.log('titre :', await g.title());
  await photo('depart');
  await ouvrir('demo.ts'); await ouvrir('unites.ts'); await k('Control+Shift+E', 1500); await k('Control+1');
  await photo('editeur');
  await k('Control+Shift+F', 1200); await g.keyboard.type('convertir', { delay: 40 }); await k('Enter', 3500); await photo('recherche');
  await k('Control+Shift+G', 1800); if (!(await g.locator('.scm-view').count())) await k('g', 1800); await g.locator('.scm-view .monaco-list-row', { hasText: 'unites.ts' }).first().click(); await pause(4000); await photo('versions');
  await ouvrir('coupe.js'); await k('Control+G'); await g.keyboard.type('8'); await k('Enter', 800); await k('F9'); await k('F5', 3500);
  if (await g.locator('.quick-input-widget:visible').count()) await k('Enter');
  await pause(9000); await g.locator('.debug-variables .monaco-list-row', { hasText: /Block|Bloc/ }).first().click().catch(() => {}); await pause(1500); await photo('debogage');
  await k('Shift+F5', 2500); await k('Control+Shift+X', 1500); await k('Control+A', 200); await g.keyboard.type('@installed ', { delay: 30 }); await k('Escape', 4000); await photo('extensions');
  await k('Control+Shift+Backquote', 7000); await g.keyboard.type('git log --oneline', { delay: 20 }); await k('Enter', 3000); await photo('terminal');
  console.log('texte visible contenant l’ancien nom :', /Visual Studio Code|VS Code/.test(await g.innerText('body')));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
