# Vérifie l'application installée : extensions, fenêtre, connexions réseau. Produit les captures dans $Sortie.
param([string]$Dossier, [string]$Sortie, [switch]$SansSignature)
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $Sortie | Out-Null
$t = Join-Path $env:RUNNER_TEMP 'verif'; $projet = Join-Path $t 'mesures'; $donnees = Join-Path $t 'donnees'; $ext = Join-Path $t 'extensions'
Remove-Item $t -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $projet, "$donnees\User" | Out-Null
Copy-Item "$PSScriptRoot\exemple\*" $projet -Recurse
Push-Location $projet
git init -q -b main; git config user.name Atelier; git config user.email atelier@example.com; git config core.autocrlf false; git add .; git commit -qm 'Première version'
(Get-Content src/unites.ts -Raw).Replace("'cm' | 'm';", "'cm' | 'm' | 'pouce';").Replace('m: 1000 }', 'm: 1000, pouce: 25.4 }') | Set-Content src/unites.ts -NoNewline
Pop-Location
'{ "workbench.colorTheme": "Etabli Nuit", "workbench.startupEditor": "none", "git.openRepositoryInParentFolders": "never", "update.mode": "none", "window.title": "${rootName}" }' | Set-Content "$donnees\User\settings.json"
if ($SansSignature) { (Get-Content "$donnees\User\settings.json" -Raw).Replace('{ ', '{ "extensions.verifySignature": false, ') | Set-Content "$donnees\User\settings.json" }

Write-Host '--- Extension depuis Open VSX'
& "$Dossier\bin\etabli.cmd" --user-data-dir $donnees --extensions-dir $ext --install-extension MS-CEINTL.vscode-language-pack-fr
if ($LASTEXITCODE -ne 0) { throw 'Installation de l''extension impossible' }
'{ "locale": "fr" }' | Set-Content "$donnees\User\locale.json"

# Premier lancement à blanc : enregistre la langue installée.
$q = Start-Process "$Dossier\Etabli.exe" -PassThru -ArgumentList "--user-data-dir=$donnees", "--extensions-dir=$ext", '--skip-welcome'
Start-Sleep 25; Get-Process Etabli -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 3
Clear-DnsClientCache
$p = Start-Process "$Dossier\Etabli.exe" -PassThru -ArgumentList "--user-data-dir=$donnees", "--extensions-dir=$ext", '--locale=fr', '--skip-welcome', '--skip-release-notes', '--disable-workspace-trust', '--remote-debugging-port=9333', "--log-net-log=$t\reseau.json", '--net-log-capture-mode=Default', $projet
try {
  node "$PSScriptRoot\captures.cjs" $Sortie
  if ($LASTEXITCODE -ne 0) { throw 'La fenêtre ne répond pas comme prévu' }
  Start-Sleep 20
} finally { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
Start-Sleep 3
Write-Host '--- Adresses demandées par la fenêtre'
$urls = [regex]::Matches((Get-Content "$t\reseau.json" -Raw), '"url":"(https?://[^"?]+)') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -notmatch '127\.0\.0\.1|localhost' } | Group-Object | Sort-Object Name
$urls | ForEach-Object { "$($_.Count)  $($_.Name)" } | Tee-Object "$Sortie\reseau.txt"
