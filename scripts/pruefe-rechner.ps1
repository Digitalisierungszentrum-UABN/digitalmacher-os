# Prüft, ob der Arbeitsrechner (Windows) für Digitalmacher-OS bereit ist.
# Ändert nichts, installiert nichts. Aufruf im Ordner des Repos:
#   powershell -ExecutionPolicy Bypass -File scripts/pruefe-rechner.ps1

$ErrorActionPreference = 'SilentlyContinue'
$fehlt = 0
$hinweise = 0

function Gut($text)     { Write-Host "  [ok]     $text" -ForegroundColor Green }
function Fehlt($text)   { Write-Host "  [fehlt]  $text" -ForegroundColor Red; $script:fehlt++ }
function Hinweis($text) { Write-Host "  [hinweis] $text" -ForegroundColor Yellow; $script:hinweise++ }

Write-Host ""
Write-Host "Digitalmacher-OS: Prüfung des Arbeitsrechners" -ForegroundColor Cyan
Write-Host ""

# Git
$git = (git --version) 2>$null
if ($git) { Gut "Git ist installiert ($git)." }
else { Fehlt "Git fehlt. Installiere es von git-scm.com und starte danach PowerShell neu." }

# Node.js
$node = (node --version) 2>$null
if ($node) {
  $major = [int]($node.TrimStart('v').Split('.')[0])
  if ($major -ge 20) { Gut "Node.js ist installiert ($node)." }
  else { Fehlt "Node.js ist zu alt ($node). Installiere die aktuelle LTS-Version von nodejs.org." }
} else { Fehlt "Node.js fehlt. Installiere die LTS-Version von nodejs.org." }

# npm
$npm = (npm --version) 2>$null
if ($npm) { Gut "npm ist installiert ($npm)." }
else { Fehlt "npm fehlt. Es kommt mit Node.js; installiere Node.js neu." }

# GitHub CLI
$gh = (gh --version) 2>$null
if ($gh) {
  Gut "GitHub CLI ist installiert."
  gh auth status *> $null
  if ($LASTEXITCODE -eq 0) { Gut "GitHub CLI ist angemeldet." }
  else { Fehlt "GitHub CLI ist nicht angemeldet. Gib 'gh auth login' ein." }
} else { Fehlt "GitHub CLI fehlt. Installiere sie von cli.github.com." }

# Claude Code
$claude = (claude --version) 2>$null
if ($claude) { Gut "Claude Code ist installiert ($claude)." }
else { Fehlt "Claude Code fehlt. Installiere es nach der Anleitung auf docs.claude.com." }

# SSH (für den Zugang zum Server)
$ssh = Get-Command ssh
if ($ssh) { Gut "SSH ist vorhanden." }
else { Fehlt "SSH fehlt. Aktiviere in den Windows-Einstellungen unter 'Optionale Features' den 'OpenSSH-Client'." }

$schluessel = @("$HOME\.ssh\id_ed25519.pub", "$HOME\.ssh\id_ecdsa.pub", "$HOME\.ssh\id_rsa.pub") | Where-Object { Test-Path $_ }
if ($schluessel) { Gut "Ein SSH-Schlüssel ist vorhanden." }
else { Hinweis "Noch kein SSH-Schlüssel. Claude legt ihn in Schritt 1 mit dir an." }

# WSL (der server-starter braucht Ansible, das unter Windows nur in WSL läuft)
$wsl = Get-Command wsl
if ($wsl) {
  wsl --status *> $null
  if ($LASTEXITCODE -eq 0) { Gut "WSL ist eingerichtet (für die Absicherung des Servers in Schritt 2)." }
  else { Hinweis "WSL ist nicht eingerichtet. Du brauchst es in Schritt 2 für die Absicherung des Servers. Claude führt dich dann durch die Einrichtung." }
} else { Hinweis "WSL fehlt. Du brauchst es in Schritt 2 für die Absicherung des Servers. Claude führt dich dann durch die Einrichtung." }

# Repo
if (Test-Path ".git") {
  Gut "Du bist im Ordner eines Git-Repos."
  $remote = (git remote get-url origin) 2>$null
  if ($remote) { Gut "Das Repo ist mit GitHub verbunden ($remote)." }
  else { Fehlt "Das Repo hat keine Verbindung zu GitHub. Lege es mit 'Use this template' an und klone es mit 'gh repo clone'." }
} else {
  Fehlt "Dieser Ordner ist kein Git-Repo. Wechsle in den Ordner deines Repos und starte die Prüfung dort."
}

Write-Host ""
if ($fehlt -eq 0) {
  Write-Host "Alles da. Starte jetzt 'claude' und gib '/plattform-einrichten' ein." -ForegroundColor Green
  exit 0
} else {
  Write-Host "Es fehlen noch $fehlt Dinge. Erledige die roten Punkte und starte die Prüfung erneut." -ForegroundColor Red
  exit 1
}
