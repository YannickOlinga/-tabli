#!/usr/bin/env python3
"""Fabrique le site d'Établi dans dist-site/ à partir de site/publication.json (version, fichier, taille, empreinte).
   python3 site/construire.py"""
import html, json, re, shutil, unicodedata
from pathlib import Path

# ---- À personnaliser -------------------------------------------------------
EDITEUR = 'YannickOlinga'
DEPOT = 'https://github.com/YannickOlinga/-tabli'
CONTACT = f'{DEPOT}/issues'
HEBERGEUR = 'GitHub Pages, un service de GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Téléphone : +1 877 448 4820.'
DATE = '31 décembre 2026'
# ----------------------------------------------------------------------------
S = Path(__file__).resolve().parent; D = S.parent / 'dist-site'
P = json.loads((S / 'publication.json').read_text()); V, EXE, SHA = P['version'], P['fichier'], P['sha256']; MO = round(P['octets'] / 1e6)
AMONT = json.loads((S.parent / 'marque/version.json').read_text())['amont']
LIEN = f'{DEPOT}/releases/download/v{V}/{EXE}'

def page(fichier, titre, desc, corps):
    nav = ''.join(f'<a class="opt" href="{u}"{" aria-current=page" if u == fichier else ""}>{t}</a>' for u, t in (('index.html#outils', 'Fonctions'), ('prise-en-main.html', 'Prise en main'), ('conditions.html', 'Conditions')))
    (D / fichier).write_text(f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>{titre}</title>
<meta name="description" content="{desc}"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="images/icone.png"><link rel="stylesheet" href="style.css"></head><body>
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="haut"><nav class="large" aria-label="Principale"><a class="marque" href="index.html"><img src="images/icone.png" alt="" width="34" height="34">Établi</a>{nav}<a class="bt" href="telecharger.html">Télécharger</a></nav><canvas id="regle" aria-hidden="true"></canvas></header>
<main id="contenu">{corps}</main>
<footer class="pied"><div class="large"><a href="telecharger.html">Télécharger</a><a href="prise-en-main.html">Prise en main</a><a href="{DEPOT}">Code source</a><a href="conditions.html">Conditions d’utilisation</a><a href="confidentialite.html">Confidentialité</a><a href="mentions-legales.html">Mentions légales</a><a href="{CONTACT}">Contact</a><p>Établi {V} est basé sur Code - OSS {AMONT}, publié par Microsoft sous licence MIT. C’est un projet indépendant, ni affilié à Microsoft, ni approuvé par Microsoft. Les marques citées appartiennent à leurs propriétaires.</p></div></footer>
<script src="script.js"></script></body></html>''', encoding='utf-8')

def ancre(t): return re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', html.unescape(t).lower()).encode('ascii', 'ignore').decode()).strip('-')
def texte(fichier, titre, chapo, desc, corps):
    corps = re.sub(r'<h2>(.*?)</h2>', lambda m: f'<h2 id="{ancre(m[1])}">{m[1]}</h2>', corps)
    som = ''.join(f'<a href="#{i}">{t}</a>' for i, t in re.findall(r'<h2 id="(.*?)">(.*?)</h2>', corps))
    page(fichier, f'{titre} | Établi', desc, f'<div class="titre"><div class="large"><h1>{titre}</h1><p>{chapo}</p></div></div><div class="large texte"><aside aria-label="Sommaire">{som}</aside><article>{corps}</article></div>')

shutil.rmtree(D, ignore_errors=True); D.mkdir()
for d in ('images', 'polices'): shutil.copytree(S / d, D / d)
for f in ('style.css', 'script.js'): shutil.copy(S / f, D)
(D / '.nojekyll').touch()
# Fichier lu par Établi pour ses mises à jour automatiques.
if P.get('commit'):
    (D / 'maj').mkdir()
    (D / 'maj/win32-x64-user.json').write_text(json.dumps({'version': P['commit'], 'productVersion': V, 'timestamp': P['date'], 'url': LIEN, 'sha256hash': SHA}, indent=2))

OUTILS = [('editeur', 'Écrire', 'Complétion, définitions, renommage et erreurs en direct pour JavaScript et TypeScript. D’autres langages s’ajoutent par extension.', 'Un fichier TypeScript ouvert dans Établi, avec l’arbre du projet à gauche'),
    ('recherche', 'Chercher', 'Cherchez et remplacez dans tout le projet, avec casse, mot entier, expression régulière et filtres de dossiers.', 'Résultats d’une recherche dans tout le projet'),
    ('versions', 'Comparer', 'Relisez vos modifications côte à côte, validez, changez de branche. Établi pilote le Git installé sur votre ordinateur.', 'Comparaison de deux versions d’un fichier dans Établi'),
    ('debogage', 'Déboguer', 'Posez un point d’arrêt, avancez pas à pas, lisez les variables et la pile d’appels de vos programmes Node.js.', 'Programme arrêté sur un point d’arrêt'),
    ('extensions', 'Étendre', 'Langages, thèmes, outils : installez ce qu’il vous faut depuis le registre ouvert Open VSX.', 'La liste des extensions installées dans Établi')]
boutons = ''.join(f'<button role="tab" id="t-{i}" data-image="{i}" data-alt="{a}" aria-controls="ecran" aria-selected="{str(n == 0).lower()}" tabindex="{0 if n == 0 else -1}"><b>{t}</b><span>{d}</span></button>' for n, (i, t, d, a) in enumerate(OUTILS))
page('index.html', 'Établi, éditeur de code libre pour Windows', 'Établi est un éditeur de code libre et gratuit pour Windows : écriture, recherche, Git, débogage et extensions Open VSX, sans télémétrie.', f'''
<section class="une"><div class="large"><div><h1>Un éditeur de code complet, sans télémétrie</h1><p>Écrivez, cherchez, comparez et déboguez au même endroit. Établi est libre et gratuit, et ses extensions viennent d’un registre ouvert.</p><div class="actions"><a class="bt" href="{LIEN}">Télécharger pour Windows</a><a class="bt vide" href="{DEPOT}">Voir le code source</a></div><small>Version {V}, Windows 10 ou 11 en 64 bits, {MO} Mo. En installant Établi, vous acceptez les <a style="color:inherit" href="conditions.html">conditions d’utilisation</a>.</small></div>
<div class="fenetre"><img src="images/editeur.webp" width="1800" height="1138" alt="{OUTILS[0][3]}"></div></div></section><div class="metre" aria-hidden="true"></div>
<section class="meuble large" id="outils"><h2>Cinq gestes, une seule fenêtre</h2><div class="cabinet"><div class="tiroirs" role="tablist" aria-orientation="vertical" aria-label="Fonctions d’Établi">{boutons}</div><div class="ecran" id="ecran" role="tabpanel" aria-labelledby="t-editeur"><img src="images/editeur.webp" width="1800" height="1138" alt="{OUTILS[0][3]}"></div></div></section>
<section class="prive"><div class="large"><div><h2>Votre code reste sur votre ordinateur</h2><p style="margin-top:20px;font-size:19px">Établi n’envoie ni statistiques d’usage, ni rapports, ni extraits de code. Les rares connexions qu’il ouvre sont listées, avec leur raison.</p><a href="confidentialite.html">Voir la liste des connexions</a></div><ul><li><b>Pas de compte</b>Vous installez, vous ouvrez un dossier, vous travaillez.</li><li><b>Pas d’assistant IA imposé</b>GitHub Copilot n’est pas inclus.</li><li><b>Pas de conflit</b>Établi garde ses réglages à part et cohabite avec vos autres éditeurs.</li></ul></div></section>
<section class="ext"><div class="large"><div><h2>Passez l’interface en français</h2><p>L’interface est en anglais au départ. Une extension suffit pour la traduire, depuis l’éditeur ou en une commande.</p><p>Les autres extensions s’installent de la même façon.</p><a href="prise-en-main.html#passer-en-francais">Voir les étapes</a></div><pre tabindex="0"><code><s># Dans un terminal, après l’installation</s>
<i>etabli</i> --install-extension <u>MS-CEINTL.vscode-language-pack-fr</u>

<s># Ouvrir un dossier</s>
<i>etabli</i> <u>C:\\projets\\mon-site</u></code></pre></div></section>
<section class="pose"><div class="large"><div><h2>Prêt à installer</h2><p>L’installation ne demande pas de droits d’administrateur et se retire depuis les paramètres de Windows.</p><div class="actions" style="margin-top:26px"><a class="bt" href="{LIEN}">Télécharger pour Windows</a><a class="bt vide" href="telecharger.html">Détails et vérification</a></div></div><dl><div><dt>Version</dt><dd>{V}</dd></div><div><dt>Date</dt><dd>{DATE}</dd></div><div><dt>Système</dt><dd>Windows 10 ou 11, 64 bits</dd></div><div><dt>Taille</dt><dd>{MO} Mo</dd></div><div><dt>Prix</dt><dd>Gratuit</dd></div></dl></div></section>''')

texte('telecharger.html', 'Télécharger Établi', f'Version {V}, publiée le {DATE}. Gratuite, sans compte.', 'Télécharger l’installeur Windows d’Établi et vérifier son empreinte.', f'''
<h2>Windows</h2><p>Pour Windows 10 ou 11, en 64 bits. {MO} Mo.</p><p><a class="bt" href="{LIEN}">Télécharger l’installeur</a></p><p>En installant Établi, vous acceptez les <a href="conditions.html">conditions d’utilisation</a>.</p>
<h2>Installer</h2><ol><li>Ouvrez le fichier téléchargé et suivez les étapes.</li><li>Lancez Établi, puis ouvrez un dossier avec le menu File, Open Folder.</li></ol><p>Installez aussi <a href="https://git-scm.com/downloads">Git</a> pour suivre vos versions, et <a href="https://nodejs.org">Node.js</a> pour déboguer du JavaScript.</p>
<h2>Si Windows affiche un avertissement</h2><p>L’installeur n’a pas encore de signature numérique : Windows peut indiquer que l’éditeur est inconnu. Avant de continuer, vérifiez que votre fichier est bien celui publié ici. Si l’empreinte diffère, supprimez-le.</p>
<h2>Vérifier le fichier</h2><p>Dans PowerShell, depuis le dossier du téléchargement :</p><pre tabindex="0"><code>Get-FileHash .\\{EXE} -Algorithm SHA256</code></pre><p>Le résultat doit être :</p><p class="empreinte"><code>{SHA}</code></p>
<h2>Mettre à jour ou retirer</h2><p>Depuis la version 1.151.101, Établi cherche et télécharge ses mises à jour tout seul, puis vérifie leur empreinte. Il les installe quand vous cliquez sur « Redémarrer pour mettre à jour ». Vos réglages sont gardés. Pour choisir vous-même, modifiez le réglage <code>update.mode</code>.</p><p>Si vous avez la version 1.151.1, installez celle-ci une fois à la main.</p><p>Pour retirer Établi, passez par Paramètres, puis Applications. Vos projets ne sont jamais touchés. Vos réglages restent dans <code>%APPDATA%\\Etabli</code> et vos extensions dans <code>%USERPROFILE%\\.etabli</code>.</p>
<h2>macOS et Linux</h2><p>Il n’y a pas encore d’installeur. Vous pouvez compiler Établi depuis <a href="{DEPOT}">son code source</a>.</p>''')

ligne = lambda l: '<table>' + ''.join(f'<tr><td>{a}</td><td><kbd>{b}</kbd></td></tr>' for a, b in l) + '</table>'
texte('prise-en-main.html', 'Prise en main', 'Ouvrir un projet, passer en français, déboguer, ajouter des extensions.', 'Guide de démarrage d’Établi : raccourcis, langue, débogage et extensions.', f'''
<h2>Ouvrir un projet</h2><p>Dans le menu File, choisissez Open Folder. Établi demande si vous faites confiance à ce dossier : répondez oui seulement si vous savez d’où il vient, car un projet peut contenir des tâches qui s’exécutent.</p>
<h2>Passer en français</h2><ol><li>Ouvrez les extensions avec <kbd>Ctrl+Maj+X</kbd>.</li><li>Cherchez « French Language Pack » et installez-le.</li><li>Appuyez sur <kbd>Ctrl+Maj+P</kbd>, tapez « Configure Display Language » et choisissez le français.</li></ol>
<h2>Les raccourcis à connaître</h2>{ligne([('Toutes les commandes', 'Ctrl+Maj+P'), ('Aller à un fichier', 'Ctrl+P'), ('Chercher dans le projet', 'Ctrl+Maj+F'), ('Aller à la définition', 'F12'), ('Renommer un symbole', 'F2'), ('Sélectionner l’occurrence suivante', 'Ctrl+D'), ('Afficher le panneau du bas', 'Ctrl+J')])}
<h2>Déboguer un programme</h2><ol><li>Ouvrez un fichier JavaScript.</li><li>Cliquez à gauche d’un numéro de ligne pour poser un point d’arrêt.</li><li>Appuyez sur <kbd>F5</kbd>. Avancez ligne par ligne avec <kbd>F10</kbd>.</li></ol><p>Node.js doit être installé. D’autres langages se déboguent avec leur extension.</p>
<h2>Ajouter des extensions</h2><p>Établi utilise <a href="https://open-vsx.org">Open VSX</a>, un registre ouvert. Certaines extensions du catalogue de Microsoft n’y sont pas.</p><p>Établi ne vérifie pas la signature des extensions. Avant d’en installer une, regardez qui la publie et son nombre de téléchargements.</p>
<h2>Changer de thème</h2><p>Appuyez sur <kbd>Ctrl+K</kbd> puis <kbd>Ctrl+T</kbd>. « Établi Nuit » et « Établi Jour » sont fournis, avec d’autres.</p>''')

texte('conditions.html', 'Conditions d’utilisation', f'Version du {DATE}.', 'Conditions d’utilisation d’Établi et de son site.', f'''
<div class="bref"><h2>En bref</h2><ul><li>Établi est libre et gratuit, y compris pour un usage professionnel.</li><li>Votre code vous appartient.</li><li>Le logiciel est fourni sans garantie : gardez des sauvegardes.</li><li>Les extensions viennent de tiers, sous leur responsabilité.</li><li>Vos droits de consommateur restent entiers.</li></ul><p style="margin-top:12px">Ce résumé vous aide à lire. Seul le texte ci-dessous vous engage.</p></div>
<h2>1. Objet et acceptation</h2><p>Ces conditions encadrent l’utilisation du logiciel Établi (« le logiciel ») et de ce site. Ils sont proposés gratuitement par {EDITEUR} (« l’éditeur »).</p><p>Vous les acceptez en installant le logiciel. Si vous n’êtes pas d’accord, ne l’installez pas.</p>
<h2>2. Licence</h2><p>Établi est basé sur Code - OSS, dont le code est publié par Microsoft sous <a href="{DEPOT}/blob/main/LICENSE.txt">licence MIT</a>. Les modifications propres à Établi suivent la même licence. Vous pouvez utiliser, copier, modifier et redistribuer ce code, même dans un cadre commercial, en conservant les notices de licence.</p><p>Si ces conditions contredisent une licence libre sur vos droits concernant le code, cette licence l’emporte.</p>
<h2>3. Composants tiers</h2><p>Le logiciel intègre des composants d’autres auteurs. Chacun garde sa propre licence, indiquée dans <a href="{DEPOT}/blob/main/ThirdPartyNotices.txt">la liste des composants tiers</a> ou jointe au composant.</p>
<h2>4. Extensions</h2><p>Les extensions que vous installez sont publiées par des tiers sur Open VSX. Leurs auteurs en fixent les conditions et en sont responsables. Une extension agit avec vos droits sur l’ordinateur, et Établi ne vérifie pas sa signature.</p>
<h2>5. Votre code</h2><p>Vous gardez tous vos droits sur les fichiers que vous créez ou modifiez. L’éditeur n’y a pas accès et ne réclame aucun droit dessus.</p>
<h2>6. Votre responsabilité</h2><ul><li>Vous utilisez le logiciel dans le respect de la loi et des droits d’autrui.</li><li>Vous sauvegardez vos fichiers importants.</li><li>Vous n’ouvrez et n’exécutez que des projets et des extensions auxquels vous faites confiance.</li><li>Le logiciel télécharge ses mises à jour automatiquement et les installe quand vous acceptez de redémarrer. Si vous désactivez cette fonction, vous installez vous-même les nouvelles versions, qui corrigent aussi des failles de sécurité.</li></ul>
<h2>7. Absence de garantie</h2><p>Le logiciel et le site sont fournis gratuitement et en l’état. Dans les limites permises par la loi, l’éditeur ne garantit ni l’absence d’erreurs, ni l’adaptation à un besoin particulier, ni la disponibilité du site, d’Open VSX ou de futures versions.</p>
<h2>8. Limites de responsabilité</h2><p>Dans les limites permises par la loi, l’éditeur n’est pas responsable des dommages indirects, ni des pertes de données qu’une sauvegarde aurait évitées.</p><p>Rien ici n’exclut ou ne limite une responsabilité que la loi interdit d’écarter, notamment en cas de faute lourde, de faute intentionnelle ou d’atteinte à la personne.</p>
<h2>9. Vos droits de consommateur</h2><p>Si vous êtes consommateur, ces conditions ne réduisent aucun des droits que la loi vous accorde.</p>
<h2>10. Données personnelles</h2><p>Le traitement des données est décrit sur la page <a href="confidentialite.html">Confidentialité</a>.</p>
<h2>11. Nom et logo</h2><p>Les licences libres portent sur le code. Si vous diffusez une version modifiée, donnez-lui un autre nom et une autre icône, pour que personne ne la confonde avec Établi.</p>
<h2>12. Changements</h2><p>Ces conditions peuvent évoluer. La date en haut de page indique la version en vigueur. La version acceptée à l’installation continue de s’appliquer à la copie que vous avez installée.</p>
<h2>13. Droit applicable</h2><p>Ces conditions sont soumises au droit français. Si vous êtes consommateur et vivez dans un autre pays, vous gardez la protection des règles impératives de ce pays.</p><p>En cas de désaccord, <a href="{CONTACT}">contactez d’abord l’éditeur</a> pour chercher une solution amiable. À défaut, les tribunaux compétents sont ceux prévus par la loi.</p>
<h2>14. Clause invalide</h2><p>Si une clause est jugée non valable, les autres restent en vigueur.</p>''')

texte('confidentialite.html', 'Confidentialité', f'Version du {DATE}.', 'Les connexions ouvertes par Établi et par ce site, et leur raison.', f'''
<div class="bref"><h2>En bref</h2><ul><li>Établi n’envoie aucune donnée à son éditeur.</li><li>La télémétrie de Code - OSS n’est pas activée.</li><li>Ce site n’utilise ni cookie, ni mesure d’audience.</li></ul></div>
<h2>Ce que le logiciel garde</h2><p>Vos réglages, votre historique et vos textes non enregistrés restent sur votre ordinateur, dans <code>%APPDATA%\\Etabli</code>. Vos extensions sont dans <code>%USERPROFILE%\\.etabli</code>.</p>
<h2>Connexions automatiques</h2><p>Lors de nos essais, l’éditeur a contacté deux services sans action de notre part. Un troisième s’y ajoute depuis la version 1.151.101 :</p><table><tr><th>Service</th><th>Raison</th></tr><tr><td>Open VSX (open-vsx.org), géré par la fondation Eclipse</td><td>Chercher les mises à jour des extensions que vous avez installées</td></tr><tr><td>GitHub (yannickolinga.github.io et github.com)</td><td>Chercher et télécharger les mises à jour d’Établi. La demande indique votre version d’Établi et de Windows</td></tr><tr><td>Google (gvt1.com)</td><td>Télécharger une fois le dictionnaire d’orthographe de votre langue, intégré au moteur Chromium</td></tr></table><p style="margin-top:16px">Comme pour toute connexion, ces services voient votre adresse IP. Pour arrêter la première, réglez <code>extensions.autoCheckUpdates</code> sur <code>false</code>. Pour arrêter la deuxième, réglez <code>update.mode</code> sur <code>none</code>.</p>
<h2>Connexions selon votre usage</h2><ul><li>Pour compléter certains fichiers, Établi peut télécharger un schéma JSON, des informations sur un paquet npm ou des définitions de types.</li><li>Git, le terminal et vos programmes se connectent quand vous les lancez.</li><li>Si vous vous connectez à GitHub ou à Microsoft, ces services appliquent leurs propres règles.</li><li>Une extension peut envoyer des données à son auteur. Lisez sa page avant de l’installer.</li></ul>
<h2>Le site</h2><p>Aucun cookie, aucun traceur, aucune police ni aucun script chargé depuis un autre site.</p><p>Ce site et l’installeur sont hébergés par GitHub, aux États-Unis. GitHub enregistre l’adresse IP des visiteurs pour la sécurité de son service, selon <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement">sa politique de confidentialité</a>.</p>
<h2>Vos droits</h2><p>L’éditeur ne détient aucune donnée sur vous, sauf ce que vous lui écrivez. Vous pouvez en demander l’accès, la correction ou l’effacement en <a href="{CONTACT}">contactant l’éditeur</a>. Attention : les messages envoyés sur GitHub sont publics. Vous pouvez aussi adresser une réclamation à la <a href="https://www.cnil.fr">CNIL</a>.</p>''')

texte('mentions-legales.html', 'Mentions légales', 'Qui publie ce site et qui l’héberge.', 'Mentions légales du site d’Établi.', f'''
<h2>Éditeur</h2><p>Ce site est édité à titre non professionnel par {EDITEUR}. Contact : <a href="{CONTACT}">page de contact sur GitHub</a>.</p>
<h2>Hébergeur</h2><p>{html.escape(HEBERGEUR)}</p>
<h2>Propriété intellectuelle</h2><p>Le code d’Établi et celui de Code - OSS sont sous licence MIT. Le nom, l’icône et les textes de ce site appartiennent à l’éditeur. La police Overpass est sous licence SIL Open Font. Les marques citées appartiennent à leurs propriétaires.</p>
<h2>Signaler un problème</h2><p>Pour signaler une erreur ou un contenu illicite, <a href="{CONTACT}">contactez l’éditeur</a>.</p>''')
print(D, sum(1 for f in D.rglob('*') if f.is_file()), 'fichiers')
