#!/usr/bin/env python3
"""Applique la marque Établi à un arbre Code - OSS. Relançable après chaque mise à jour amont.

Dépendances : Pillow et rsvg-convert. Usage : python3 marque/appliquer.py
Les noms techniques sont en ASCII (« Etabli ») : ils servent de noms de fichiers,
d'exécutables et d'en-têtes HTTP. Les notices de licence d'origine ne sont jamais modifiées.
"""
import colorsys, io, json, re, subprocess
from pathlib import Path
from PIL import Image, ImageDraw

RACINE = Path(__file__).resolve().parent.parent
NOM, ID, DEPOT, EDITEUR = 'Etabli', 'etabli', 'https://github.com/YannickOlinga/-tabli', 'Etabli'
PETROLE, JAUNE = '#0e2529', '#f2ca45'
ICONE = (RACINE / 'marque/icone.svg').read_text()
lire = lambda p: (RACINE / p).read_text(encoding='utf-8')
def ecrire(p, t): (RACINE / p).write_text(t, encoding='utf-8', newline='')
def remplacer(p, *paires):
    if not (RACINE / p).exists(): return print('absent :', p)
    t = lire(p)
    for a, b in paires:
        if a not in t and b not in t: print(f'introuvable dans {p} : {a[:60]}')
        t = t.replace(a, b)
    ecrire(p, t)

# ---- 1. product.json -------------------------------------------------------
p = json.loads(lire('product.json'))
p.update({
    'nameShort': NOM, 'nameLong': NOM, 'applicationName': ID, 'dataFolderName': '.etabli', 'sharedDataFolderName': '.etabli-shared',
    'win32MutexName': ID, 'licenseUrl': f'{DEPOT}/blob/main/LICENSE.txt', 'serverLicenseUrl': f'{DEPOT}/blob/main/LICENSE.txt',
    'serverApplicationName': 'etabli-server', 'serverDataFolderName': '.etabli-server', 'tunnelApplicationName': 'etabli-tunnel',
    'win32DirName': NOM, 'win32NameVersion': NOM, 'win32RegValueName': NOM,
    # Identifiants propres : l'installeur ne remplacera jamais un VS Code déjà présent.
    'win32x64AppId': '{{6C1B4E0A-52D3-4B7E-9A41-0E7D3C5F8A11}', 'win32arm64AppId': '{{B07F2D95-8E64-4C1A-A3D8-51C96E2B7F22}',
    'win32x64UserAppId': '{{3E9A7C48-1F05-4D62-8B7C-D2406A9E5C33}', 'win32arm64UserAppId': '{{F4825B16-C97A-4E38-B150-7A8D3F61E044}',
    'win32AppUserModelId': 'Etabli.Editeur', 'win32ShellNameShort': 'E&tabli', 'win32TunnelServiceMutex': 'etabli-tunnelservice', 'win32TunnelMutex': 'etabli-tunnel',
    'darwinBundleIdentifier': 'fr.etabli.editeur', 'darwinProfileUUID': '9D5E1C70-4A2B-4F86-B3E9-62C7A8D01F55', 'darwinProfilePayloadUUID': '27F0B8A4-6D13-4C95-8E5A-B94D1E7C3066',
    'linuxDesktopName': 'fr.etabli.Editeur', 'linuxIconName': ID, 'urlProtocol': ID, 'reportIssueUrl': f'{DEPOT}/issues/new',
    # Le Marketplace de Microsoft est réservé à ses produits ; Open VSX est ouvert à tous.
    'extensionsGallery': {'serviceUrl': 'https://open-vsx.org/vscode/gallery', 'itemUrl': 'https://open-vsx.org/vscode/item',
        'extensionUrlTemplate': 'https://open-vsx.org/vscode/gallery/{publisher}/{name}/latest', 'resourceUrlTemplate': 'https://open-vsx.org/vscode/unpkg/{publisher}/{name}/{version}/{path}', 'controlUrl': '', 'nlsBaseUrl': ''},
    'linkProtectionTrustedDomains': ['https://open-vsx.org'],
    'enableTelemetry': False,
})
p.pop('voiceWsUrl', None)  # service interne de Microsoft
p['onboardingThemes'] = [{'id': 'etabli-nuit', 'label': 'Établi Nuit', 'themeId': 'Etabli Nuit', 'type': 'dark'}, {'id': 'etabli-jour', 'label': 'Établi Jour', 'themeId': 'Etabli Jour', 'type': 'light'}] + [t for t in p.get('onboardingThemes', []) if not t['id'].startswith('etabli')]
ecrire('product.json', json.dumps(p, indent='\t', ensure_ascii=False) + '\n')

# ---- 2. Icônes -------------------------------------------------------------
def png(svg, l, h=None):
    d = subprocess.run(['rsvg-convert', '-w', str(l), '-h', str(h or l)], input=svg.encode(), capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(d)).convert('RGBA')
grande = png(ICONE, 1024)
def ico(dest): grande.save(RACINE / dest, format='ICO', sizes=[(s, s) for s in (16, 24, 32, 48, 64, 128, 256)])
for f in ('src/vs/workbench/browser/media/code-icon.svg', 'src/vs/sessions/browser/media/sessions-icon.svg', 'src/vs/sessions/browser/media/vscode-icon.svg', 'extensions/github-authentication/media/code-icon.svg'):
    if (RACINE / f).exists(): ecrire(f, ICONE)
for f in ('resources/win32/code.ico', 'resources/win32/sessions.ico', 'resources/server/favicon.ico', 'extensions/github-authentication/media/favicon.ico', 'extensions/microsoft-authentication/media/favicon.ico'):
    if (RACINE / f).exists(): ico(f)
grande.save(RACINE / 'resources/darwin/code.icns', format='ICNS')
for f, s in (('linux/code.png', 1024), ('server/code-512.png', 512), ('server/code-192.png', 192), ('win32/code_150x150.png', 150), ('win32/code_70x70.png', 70)): png(ICONE, s).save(RACINE / 'resources' / f)
for f in (RACINE / 'resources/win32').glob('inno-*.bmp'):
    l, h = Image.open(f).size
    grand = 'big' in f.name
    im = Image.new('RGB', (l, h), PETROLE if grand else '#ffffff')
    if grand:
        d = ImageDraw.Draw(im); b = l // 9
        d.rectangle([0, 0, b, h], fill=JAUNE)
        for i, y in enumerate(range(0, h, max(4, l // 24))): d.line([0, y, b if i % 5 == 0 else b // 2, y], fill=PETROLE, width=max(1, l // 160))
        t = int(l * .62); x, y = b + (l - b - t) // 2, h // 5
    else: t = min(l, h); x, y = (l - t) // 2, (h - t) // 2
    i = grande.resize((t, t), Image.LANCZOS); im.paste(i, (x, y), i); im.save(f)

# Filigrane de l'éditeur vide : le mètre, au trait.
def filigrane(c, o): return f'<svg width="260" height="260" viewBox="0 0 260 260" opacity="{o}" fill="none" stroke="{c}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg"><path d="M62 72h138v36H98v24h76v36H98v24h102v36H62z"/><path d="M118 72v16M140 72v10M162 72v16M184 72v10M118 132v14M140 132v9M118 192v16M140 192v10M162 192v16M184 192v10M128 50l42-34"/></svg>\n'
base = 'src/vs/workbench/browser/parts/editor/media/letterpress-'
for n, c, o in (('dark', '#93b3b1', .3), ('light', '#4c6d6f', .25), ('hcDark', '#ffffff', .6), ('hcLight', '#000000', .6)): ecrire(f'{base}{n}.svg', filigrane(c, o))
for n, c in (('dark', '#93b3b1'), ('light', '#4c6d6f')):
    f = f'src/vs/sessions/contrib/chat/browser/media/letterpress-sessions-{n}.svg'
    if (RACINE / f).exists(): ecrire(f, filigrane(c, .3))
f = 'src/vs/sessions/contrib/aquarium/browser/vscodeLogoPath.ts'
if (RACINE / f).exists(): ecrire(f, re.sub(r"(VSCODE_LOGO_PATH = ')[^']*'", r"\1M20 14H76V32H40V39H66V57H40V64H76V82H20Z'", lire(f)).replace('// VS Code logo silhouette path, extracted from sessions/contrib/chat/browser/media/vscode-icon.svg.', '// Etabli logo silhouette path.'))

# ---- 3. Thèmes -------------------------------------------------------------
T = 'extensions/theme-defaults/themes/'
def jsonc(t):
    t = re.sub(r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*.*?\*/', lambda m: m[1] or '', t, flags=re.S)
    return json.loads(re.sub(r',(\s*[}\]])', r'\1', t))
def couleurs(f):
    d = jsonc(lire(T + f)); c = couleurs(d['include'][2:]) if 'include' in d else {}
    return {**c, **d.get('colors', {})}
def teinter(v, sombre, accent):
    if not isinstance(v, str) or not re.fullmatch(r'#[0-9a-fA-F]{3,8}', v): return v
    s = v[1:]; s = ''.join(x * 2 for x in s) if len(s) in (3, 4) else s
    a = s[6:]; r, g, b = (int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))
    t, l, sat = colorsys.rgb_to_hls(r, g, b)
    if max(r, g, b) - min(r, g, b) < .09:           # gris : pétrole, même contraste
        if l > .985 or l < .004: return v
        if sombre: l = .055 + l * .93; sat = .48 if l < .3 else .13
        else: sat = .30 if l > .5 else .42
        r, g, b = colorsys.hls_to_rgb(.522, min(l, .97), sat)
    elif .5 < t < .68: return accent + a            # bleu d'origine : accent d'Établi
    return '#' + ''.join(f'{round(x * 255):02x}' for x in (r, g, b)) + a
def theme(source, nom, sombre, accent, sur, syn, ecrase):
    c = {k: teinter(v, sombre, accent) for k, v in couleurs(source).items()}
    for k in ('button', 'badge', 'activityBarBadge', 'statusBarItem.remote', 'extensionButton.prominent', 'statusBarItem.prominent'):
        sep = '' if '.' in k else '.'
        c[f'{k}{sep or ""}{"background" if sep else "Background"}'] = accent; c[f'{k}{sep or ""}{"foreground" if sep else "Foreground"}'] = sur
    c.update({'button.hoverBackground': accent + 'e0', 'button.border': accent, 'focusBorder': accent + 'b0', 'statusBar.debuggingBackground': accent, 'statusBar.debuggingForeground': sur, 'editorCursor.foreground': accent, 'editorLineNumber.activeForeground': accent, 'tab.activeBorderTop': accent, 'activityBar.activeBorder': accent, 'panelTitle.activeBorder': accent, 'editor.selectionBackground': accent + '40', **ecrase})
    regles = [(['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.expression', 'keyword.operator.new', 'entity.name.tag', 'variable.language'], 'motcle'), (['string', 'markup.inline.raw', 'string.quoted', 'meta.embedded.assembly'], 'chaine'),
        (['constant.numeric', 'constant.language', 'string.regexp', 'constant.character.escape', 'keyword.other.unit'], 'nombre'), (['entity.name.type', 'entity.name.class', 'support.class', 'support.type', 'entity.other.attribute-name', 'support.type.property-name', 'entity.other.inherited-class'], 'type'),
        (['entity.name.function', 'support.function', 'meta.function-call.generic'], 'fonction'), (['punctuation', 'keyword.operator'], 'ponct'), (['markup.heading', 'entity.name.section'], 'motcle')]
    ecrire(T + f'etabli-{nom.lower()}.json', json.dumps({'$schema': 'vscode://schemas/color-theme', 'name': f'Établi {nom}', 'type': 'dark' if sombre else 'light', 'semanticHighlighting': True, 'colors': c,
        'tokenColors': [{'scope': ['variable', 'meta.definition.variable.name', 'source', 'meta.template.expression'], 'settings': {'foreground': syn['encre']}}] + [{'scope': s, 'settings': {'foreground': syn[k]}} for s, k in regles] + [{'scope': ['comment', 'punctuation.definition.comment'], 'settings': {'foreground': syn['comm'], 'fontStyle': 'italic'}}, {'scope': 'markup.bold', 'settings': {'fontStyle': 'bold'}}, {'scope': 'markup.italic', 'settings': {'fontStyle': 'italic'}}, {'scope': 'invalid', 'settings': {'foreground': '#ff6b57'}}],
        'semanticTokenColors': {'type': syn['type'], 'class': syn['type'], 'interface': syn['type'], 'enum': syn['type'], 'function': syn['fonction'], 'method': syn['fonction'], 'enumMember': syn['nombre']}}, indent='\t', ensure_ascii=False) + '\n')
    return c
nuit = theme('2026-dark.json', 'Nuit', True, JAUNE, '#1c2208', dict(encre='#e3efec', motcle='#f2ca45', chaine='#a5dc9a', nombre='#ffa987', type='#7bd3e6', fonction='#f3e3b0', comm='#6f9592', ponct='#a9c6c3'),
    {'editor.background': PETROLE, 'sideBar.background': '#143136', 'activityBar.background': '#143136', 'titleBar.activeBackground': '#143136', 'titleBar.inactiveBackground': '#143136', 'statusBar.background': '#143136', 'panel.background': PETROLE, 'terminal.background': PETROLE, 'editorGroupHeader.tabsBackground': '#143136', 'tab.inactiveBackground': '#143136', 'tab.activeBackground': PETROLE, 'editor.foreground': '#e3efec', 'foreground': '#cfe0dd'})
jour = theme('2026-light.json', 'Jour', False, '#0b6470', '#ffffff', dict(encre='#0f2c30', motcle='#0b6470', chaine='#3f7a1f', nombre='#b5451b', type='#7a3f8f', fonction='#8a5a00', comm='#5d7775', ponct='#3c5a5c'),
    {'editor.background': '#ffffff', 'sideBar.background': '#eaf2f1', 'activityBar.background': '#eaf2f1', 'titleBar.activeBackground': '#eaf2f1', 'statusBar.background': '#eaf2f1', 'editorGroupHeader.tabsBackground': '#eaf2f1', 'tab.inactiveBackground': '#eaf2f1', 'tab.activeBackground': '#ffffff', 'editor.foreground': '#0f2c30'})
pk = json.loads(lire('extensions/theme-defaults/package.json'))
pk['contributes']['themes'] = [{'id': 'Etabli Nuit', 'label': 'Établi Nuit', 'uiTheme': 'vs-dark', 'path': './themes/etabli-nuit.json'}, {'id': 'Etabli Jour', 'label': 'Établi Jour', 'uiTheme': 'vs', 'path': './themes/etabli-jour.json'}] + [t for t in pk['contributes']['themes'] if not t['id'].startswith('Etabli')]
ecrire('extensions/theme-defaults/package.json', json.dumps(pk, indent=2, ensure_ascii=False) + '\n')
f = 'src/vs/workbench/services/themes/common/workbenchThemeService.ts'
t = lire(f).replace("COLOR_THEME_DARK = 'Dark 2026'", "COLOR_THEME_DARK = 'Etabli Nuit'").replace("COLOR_THEME_LIGHT = 'Light 2026'", "COLOR_THEME_LIGHT = 'Etabli Jour'")
for const, pal in (('COLOR_THEME_DARK_INITIAL_COLORS', nuit), ('COLOR_THEME_LIGHT_INITIAL_COLORS', jour)):
    t = re.sub(rf'(export const {const} = \{{)(.*?)(\n\}};)', lambda m: m[1] + re.sub(r"'([\w.]+)': '[^']*'", lambda k: f"'{k[1]}': '{pal[k[1]]}'" if isinstance(pal.get(k[1]), str) else k[0], m[2]) + m[3], t, flags=re.S)
ecrire(f, t)

# ---- 4. IA de GitHub Copilot masquée par défaut (réactivable dans les réglages)
f = 'src/vs/workbench/contrib/chat/browser/chat.shared.contribution.ts'
t = lire(f); i = t.index("nls.localize('chat.disableAIFeatures'"); j = t.index('default:', i)
assert j - i < 400, 'réglage chat.disableAIFeatures déplacé'
ecrire(f, t[:j] + re.sub(r'^default: false', 'default: true', t[j:], count=1))

# ---- 4 bis. Signature des extensions ---------------------------------------
# Le module qui la vérifie (@vscode/vsce-sign) est propre à Microsoft et absent du code ouvert :
# avec la valeur d'origine, toute installation d'extension échoue.
f = 'src/vs/workbench/contrib/extensions/browser/extensions.contribution.ts'
t = lire(f); i = t.index('[VerifyExtensionSignatureConfigKey]: {'); j = t.index('default:', i)
assert j - i < 300, 'réglage extensions.verifySignature déplacé'
ecrire(f, t[:j] + re.sub(r'^default: true', 'default: false', t[j:], count=1))
remplacer('src/vs/platform/extensionManagement/node/extensionManagementService.ts', ('verifySignature = isBoolean(value) ? value : true;', 'verifySignature = isBoolean(value) ? value : false;'))

# ---- 4 ter. Panneau latéral droit : prévu pour l'IA, donc vide ici -----------
f = 'src/vs/workbench/browser/workbench.contribution.ts'
t = lire(f); i = t.index("'workbench.secondarySideBar.defaultVisibility': {"); j = t.index("'default':", i)
assert j - i < 400, 'réglage secondarySideBar.defaultVisibility déplacé'
ecrire(f, t[:j] + re.sub(r"^'default': '\w+'", "'default': 'hidden'", t[j:], count=1))

# ---- 4 quater. GitHub Copilot : non redistribuable, donc jamais empaqueté ----
remplacer('build/gulpfile.vscode.ts', ('\t\t\tcompileCopilotExtensionBuildTask,\n', '\t\t\t// Etabli : GitHub Copilot n’est pas empaqueté (voir marque/retirer-copilot.mjs).\n'), ('cleanExtensionsBuildTask, compileCopilotExtensionBuildTask', 'cleanExtensionsBuildTask'))

# ---- 5. Paquets et installeurs ---------------------------------------------
for f in ('build/lib/electron.ts', 'build/gulpfile.vscode.ts'):
    remplacer(f, ("'Microsoft Corporation'", f"'{EDITEUR}'"), ("'Copyright (C) 2026 Microsoft. All rights reserved'", "'Copyright (c) Microsoft Corporation (Code - OSS, MIT) and Etabli contributors'"))
remplacer('build/lib/electron.ts', ('VS Code HelpBook', 'Etabli HelpBook'))
remplacer('resources/linux/code.desktop', ('Comment=Code Editing. Redefined.', 'Comment=Editeur de code'), ('Keywords=vscode;', 'Keywords=etabli;code;'))
remplacer('resources/linux/debian/control.template', ('Microsoft Corporation <vscode-linux@microsoft.com>', 'YannickOlinga <YannickOlinga@users.noreply.github.com>'), ('https://code.visualstudio.com/docs/setup/linux', DEPOT), ('https://code.visualstudio.com/', DEPOT), ('Code editing. Redefined.', 'Code editor based on Code - OSS'), ('Visual Studio Code', NOM),
    *[(f'{x}: visual-studio-@@NAME@@\n', '') for x in ('Provides', 'Conflicts', 'Replaces')])
remplacer('resources/linux/rpm/code.spec.template', ('Microsoft Corporation', EDITEUR), ('Visual Studio Code Team <vscode-linux@microsoft.com>', 'YannickOlinga <YannickOlinga@users.noreply.github.com>'), ('https://code.visualstudio.com/docs/setup/linux', DEPOT), ('https://code.visualstudio.com/', DEPOT), ('Code editing. Redefined.', 'Code editor based on Code - OSS'), ('Visual Studio Code', NOM))
t = lire('resources/linux/code.appdata.xml')
t = re.sub(r'\s*<screenshots>.*?</screenshots>', '', t, flags=re.S)
t = re.sub(r'<summary>.*?</summary>', '<summary>Code editor based on Code - OSS</summary>', re.sub(r'<p>.*?</p>', f'<p>{NOM} is a code editor based on Code - OSS, with its own identity and the Open VSX extension registry.</p>', t, flags=re.S)).replace('https://code.visualstudio.com', DEPOT)
ecrire('resources/linux/code.appdata.xml', t)
remplacer('resources/server/manifest.json', ('Code - OSS', NOM), ('Code- OSS', NOM))
remplacer('resources/win32/appx/AppxManifest.xml', ('CN=Microsoft Corporation, O=Microsoft Corporation, L=Redmond, S=Washington, C=US', f'CN={EDITEUR}'), ('<PublisherDisplayName>Microsoft Corporation', f'<PublisherDisplayName>{EDITEUR}'))

# ---- 6. Textes affichés ----------------------------------------------------
# Uniquement le message des appels localize(clé, "message") : ni code, ni identifiants, ni notices.
CH = r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`"
APPEL = re.compile(rf'(localize2?\(\s*(?:{CH}|\{{[^{{}}]*\}})\s*,\s*)({CH})', re.S)
marque = lambda s: s.replace('Visual Studio Code', NOM).replace('VS Code', NOM)
n = 0
for f in (RACINE / 'src/vs').rglob('*.ts'):
    if '/test/' in f.as_posix(): continue
    t = f.read_text(encoding='utf-8'); u = APPEL.sub(lambda m: m[1] + marque(m[2]), t)
    if u != t: f.write_text(u, encoding='utf-8', newline=''); n += 1
for f in (RACINE / 'extensions').glob('*/package.nls.json'):
    if f.parent.name == 'copilot': continue
    t = f.read_text(encoding='utf-8')
    if marque(t) != t: f.write_text(marque(t), encoding='utf-8', newline=''); n += 1
# ---- 7. Noms de repli (développement, web, ligne de commande) --------------
remplacer('src/vs/platform/product/common/product.ts', ('Code - OSS Dev', f'{NOM} Dev'), ("applicationName: 'code-oss'", f"applicationName: '{ID}'"), ("'.vscode-oss'", "'.etabli'"), ("urlProtocol: 'code-oss'", f"urlProtocol: '{ID}'"))
remplacer('scripts/code.sh', ('Code - OSS.exe', f'{NOM}.exe'))
remplacer('cli/build.rs', ('"Code - OSS"', f'"{NOM}"'))
remplacer('cli/src/constants.rs', ('"Code - OSS"', f'"{NOM}"'), ('".vscode-oss"', '".etabli"'))
print(n, 'fichiers de textes adaptés')
