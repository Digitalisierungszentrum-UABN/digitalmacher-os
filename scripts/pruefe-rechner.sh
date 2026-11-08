#!/bin/sh
# Prüft, ob der Arbeitsrechner (Mac oder Linux) für Digitalmacher-OS bereit ist.
# Ändert nichts, installiert nichts. Aufruf im Ordner des Repos:
#   sh scripts/pruefe-rechner.sh

fehlt=0

gut()     { printf '  \033[32m[ok]\033[0m      %s\n' "$1"; }
fehlt()   { printf '  \033[31m[fehlt]\033[0m   %s\n' "$1"; fehlt=$((fehlt + 1)); }
hinweis() { printf '  \033[33m[hinweis]\033[0m %s\n' "$1"; }

printf '\n\033[36mDigitalmacher-OS: Prüfung des Arbeitsrechners\033[0m\n\n'

# Git
if command -v git >/dev/null 2>&1; then
  gut "Git ist installiert ($(git --version))."
else
  fehlt "Git fehlt. Gib im Terminal 'git --version' ein, macOS bietet dann die Installation an."
fi

# Node.js
if command -v node >/dev/null 2>&1; then
  version=$(node --version)
  major=$(echo "$version" | sed 's/^v//' | cut -d. -f1)
  if [ "$major" -ge 20 ]; then
    gut "Node.js ist installiert ($version)."
  else
    fehlt "Node.js ist zu alt ($version). Installiere die aktuelle LTS-Version von nodejs.org."
  fi
else
  fehlt "Node.js fehlt. Installiere die LTS-Version von nodejs.org."
fi

# npm
if command -v npm >/dev/null 2>&1; then
  gut "npm ist installiert ($(npm --version))."
else
  fehlt "npm fehlt. Es kommt mit Node.js; installiere Node.js neu."
fi

# GitHub CLI
if command -v gh >/dev/null 2>&1; then
  gut "GitHub CLI ist installiert."
  if gh auth status >/dev/null 2>&1; then
    gut "GitHub CLI ist angemeldet."
  else
    fehlt "GitHub CLI ist nicht angemeldet. Gib 'gh auth login' ein."
  fi
else
  fehlt "GitHub CLI fehlt. Installiere sie von cli.github.com."
fi

# Claude Code
if command -v claude >/dev/null 2>&1; then
  gut "Claude Code ist installiert."
else
  fehlt "Claude Code fehlt. Installiere es nach der Anleitung auf docs.claude.com."
fi

# SSH
if command -v ssh >/dev/null 2>&1; then
  gut "SSH ist vorhanden."
else
  fehlt "SSH fehlt."
fi

schluessel=""
for datei in "$HOME"/.ssh/id_ed25519.pub "$HOME"/.ssh/id_ecdsa.pub "$HOME"/.ssh/id_rsa.pub; do
  [ -f "$datei" ] && schluessel="$datei"
done
if [ -n "$schluessel" ]; then
  gut "Ein SSH-Schlüssel ist vorhanden."
else
  hinweis "Noch kein SSH-Schlüssel. Claude legt ihn in Schritt 1 mit dir an."
fi

# Ansible (für den server-starter in Schritt 2)
if command -v ansible >/dev/null 2>&1; then
  gut "Ansible ist installiert (für die Absicherung des Servers in Schritt 2)."
else
  hinweis "Ansible fehlt. Du brauchst es in Schritt 2 für die Absicherung des Servers. Claude führt dich dann durch die Installation."
fi

# Repo
if [ -d .git ]; then
  gut "Du bist im Ordner eines Git-Repos."
  if remote=$(git remote get-url origin 2>/dev/null); then
    gut "Das Repo ist mit GitHub verbunden ($remote)."
  else
    fehlt "Das Repo hat keine Verbindung zu GitHub. Lege es mit 'Use this template' an und klone es mit 'gh repo clone'."
  fi
else
  fehlt "Dieser Ordner ist kein Git-Repo. Wechsle in den Ordner deines Repos und starte die Prüfung dort."
fi

printf '\n'
if [ "$fehlt" -eq 0 ]; then
  printf '\033[32mAlles da. Starte jetzt „claude“ und gib „/plattform-einrichten“ ein.\033[0m\n'
  exit 0
else
  printf '\033[31mEs fehlen noch %s Dinge. Erledige die roten Punkte und starte die Prüfung erneut.\033[0m\n' "$fehlt"
  exit 1
fi
