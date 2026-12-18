// Sichert den Server mit dem server-starter ab, der dafür AUF DEM SERVER läuft.
// Auf dem Arbeitsrechner braucht es kein Ansible und kein WSL, kein zweites Repo, keine zweite Sitzung.
//
//   npm run einrichten:server-absichern -- absichern --server <ip> [--admin admin] [--stand v0.4.0] [--meldungen <ntfy-url>]
//   npm run einrichten:server-absichern -- coolify-anbinden --server <ip>     (gleich nach der Installation von Coolify)
//   npm run einrichten:server-absichern -- dashboard-oeffnen --server <ip>    (Oberfläche von Coolify nur für diesen Arbeitsrechner)
//   npm run einrichten:server-absichern -- dashboard-schliessen --server <ip> (sobald Coolify unter eigener Domain läuft)
//   npm run einrichten:server-absichern -- audit --server <ip>
//
// Der server-starter kennt ab v0.4.0 einen Coolify-Modus (docs/bausteine/coolify.md dort). Dieses
// Skript folgt genau dessen Reihenfolge und arbeitet nicht dagegen:
//   1. „absichern“ (frischer Server, Login als root per Schlüssel): server-starter in der neuesten
//      Veröffentlichung übertragen, Ansible in der Version aus dessen CI installieren, Inventar mit
//      docker_enabled und coolify_enabled schreiben, bootstrap.yml, Login als Admin vom
//      Arbeitsrechner aus testen (Schutz gegen Aussperren), site.yml, Audit.
//      Docker installiert der server-starter. root ist danach von außen gesperrt.
//   2. Coolify installieren (npm run einrichten:coolify-installieren, läuft als Admin mit sudo).
//   3. „coolify-anbinden“: site.yml --tags ssh. Erst jetzt gibt es das Docker-Netz „coolify“, und
//      root darf sich genau von dort per Schlüssel anmelden.
//
// Die Oberfläche von Coolify (Port 8000) und sein Terminal (6001, 6002) hält die Docker-Firewall
// des server-starter von Anfang an zu. Für die Einrichtung gibt „absichern“ nur die Adresse dieses
// Arbeitsrechners frei; „dashboard-schliessen“ nimmt die Freigabe wieder weg.
//
// Liest ADMIN_SUDO_PASSWORT aus den Zugängen (npm run geheimnisse), zeigt es nie an.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { brauche } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, pflicht } from './lib/werkzeug.mjs';

const SERVER_STARTER = 'Innolizer-GmbH/server-starter';
const MINDEST_STAND = [0, 4, 0]; // ab hier gibt es den Coolify-Modus
const ANSIBLE_ERSATZ = '14.5.0'; // nur falls die CI des server-starter keine Version nennt
const ZIEL = '/opt/server-starter';
const VENV = '/opt/server-starter-venv';
const INVENTAR = `${ZIEL}/inventory/host_vars/plattform.yml`;

const befehl = process.argv[2];
const a = argumente();
const server = pflicht(a, 'server', '1.2.3.4');
const admin = a.admin ?? 'admin';
const SSH_OPTIONEN = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'ControlPath=none'];

/** Befehl auf dem Server. Als root, sonst als Admin mit sudo (Passwort per stdin, nie auf der Kommandozeile). */
function fern(skript, { zeigen = false, alsAdmin = false } = {}) {
  const passwort = alsAdmin ? brauche('ADMIN_SUDO_PASSWORT') : null;
  const ziel = alsAdmin ? `${admin}@${server}` : `root@${server}`;
  const aufruf = alsAdmin ? `sudo -S -p '' bash -s` : 'bash -s';
  // Über stdin: zuerst ggf. das sudo-Passwort, dann das Skript.
  return spawnSync('ssh', [...SSH_OPTIONEN, ziel, aufruf], {
    input: `${passwort ? `${passwort}\n` : ''}${skript}\n`,
    encoding: 'utf8',
    stdio: zeigen ? ['pipe', 'inherit', 'inherit'] : 'pipe',
    maxBuffer: 64 * 1024 * 1024,
  });
}

function rootErreichbar() {
  return spawnSync('ssh', [...SSH_OPTIONEN, `root@${server}`, 'true']).status === 0;
}

function adminErreichbar() {
  return spawnSync('ssh', [...SSH_OPTIONEN, `${admin}@${server}`, 'true']).status === 0;
}

function portOffen(port) {
  return new Promise((fertig) => {
    const s = connect({ host: server, port, timeout: 5000 });
    s.on('connect', () => (s.destroy(), fertig(true)));
    s.on('timeout', () => (s.destroy(), fertig(false)));
    s.on('error', () => fertig(false));
  });
}

function oeffentlicherSchluessel() {
  const kandidaten = [a.schluessel, '~/.ssh/id_ed25519.pub', '~/.ssh/id_ecdsa.pub', '~/.ssh/id_rsa.pub'].filter(Boolean).map((p) => p.replace(/^~/, homedir()));
  const datei = kandidaten.find((p) => existsSync(p));
  if (!datei) abbrechen('Kein öffentlicher SSH-Schlüssel gefunden. Mit --schluessel <datei.pub> angeben.');
  return readFileSync(datei, 'utf8').trim();
}

function yaml(wert) {
  return JSON.stringify(wert); // JSON ist gültiges YAML
}

/** Neueste Veröffentlichung des server-starter. Mit --stand lässt sich eine bestimmte wählen. */
function neuesterStand() {
  const r = spawnSync('gh', ['api', `repos/${SERVER_STARTER}/releases/latest`, '--jq', '.tag_name'], { encoding: 'utf8' });
  const stand = (r.stdout ?? '').trim();
  if (r.status !== 0 || !/^v\d+\.\d+\.\d+$/.test(stand)) {
    abbrechen(`Neueste Version des server-starter nicht abrufbar (Zugriff auf ${SERVER_STARTER}? gh angemeldet?): ${(r.stderr ?? '').slice(0, 300)}`);
  }
  return stand;
}

function mindestensCoolifyModus(stand) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(stand);
  if (!m) return true; // Branch oder Commit: die Person weiß, was sie tut
  const teile = m.slice(1).map(Number);
  for (let i = 0; i < 3; i++) {
    if (teile[i] !== MINDEST_STAND[i]) return teile[i] > MINDEST_STAND[i];
  }
  return true;
}

/** Ansible in genau der Version, mit der dieser Stand des server-starter in dessen CI getestet wird. */
function ansibleVersion(stand) {
  const r = spawnSync('gh', ['api', `repos/${SERVER_STARTER}/contents/.github/workflows/ci.yml?ref=${stand}`, '--jq', '.content'], { encoding: 'utf8' });
  const text = r.status === 0 ? Buffer.from((r.stdout ?? '').replace(/\s/g, ''), 'base64').toString('utf8') : '';
  const version = /\bansible==(\d+\.\d+\.\d+)/.exec(text)?.[1];
  if (!version) console.log(`  Hinweis: Ansible-Version aus der CI des server-starter nicht lesbar, nehme ${ANSIBLE_ERSATZ}.`);
  return version ?? ANSIBLE_ERSATZ;
}

/** Öffentliche Adresse dieses Arbeitsrechners, so wie der Server sie in der SSH-Verbindung sieht. Kein fremder Dienst. */
function eigeneAdresse(benutzer) {
  const r = spawnSync('ssh', [...SSH_OPTIONEN, `${benutzer}@${server}`, 'echo "$SSH_CLIENT"'], { encoding: 'utf8' });
  const ip = (r.stdout ?? '').trim().split(/\s+/)[0] ?? '';
  if (r.status !== 0 || !/^[0-9a-fA-F:.]+$/.test(ip)) abbrechen('Die Adresse dieses Arbeitsrechners ließ sich nicht ermitteln (SSH-Verbindung zum Server?).');
  return `${ip}/${ip.includes(':') ? 128 : 32}`;
}

/** Einzelne Werte im Inventar des server-starter ersetzen. Die anderen bleiben stehen. */
function setzeImInventar(werte) {
  const r = fern(['set -e', ...Object.entries(werte).map(([k, v]) => `sed -i '/^${k}:/d' ${INVENTAR} && echo '${k}: ${yaml(v)}' >> ${INVENTAR}`)].join('\n'), { alsAdmin: true });
  if (r.status !== 0) abbrechen(`Inventar anpassen fehlgeschlagen: ${(r.stderr ?? '').trim()}`);
}

/** Ein Teil von site.yml, als Admin. Der Lauf selbst geschieht per sudo als root, ein become-Passwort braucht es nicht. */
function siteTeil(tags) {
  return fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/site.yml --tags ${tags} -e ansible_user=${admin}`, { alsAdmin: true, zeigen: true });
}

function dockerFirewallScharf() {
  const kette = (fern('iptables -S DOCKER-USER', { alsAdmin: true }).stdout ?? '').toString();
  return /-j DROP/.test(kette);
}

async function audit({ alsAdmin }) {
  console.log('\n▸ Audit des server-starter');
  const r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/audit.yml 2>&1`, { alsAdmin });
  const zeilen = (r.stdout ?? '').toString().split('\n').filter((z) => /FAILED|failed=|fatal:|"msg":|WARN|Hinweis|ok:/.test(z));
  for (const z of zeilen.slice(-60)) console.log(`  ${z.trim().slice(0, 240)}`);
  console.log('\n  Im Coolify-Modus kennt das Audit die Freigabe für root aus dem Netz von Coolify.');
  console.log('  Was es bemängelt, ist ein echter Befund.');

  console.log('\n▸ Prüfung von außen');
  const passwortLogin = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'PreferredAuthentications=password', '-o', 'PubkeyAuthentication=no', '-o', 'ConnectTimeout=10', `root@${server}`, 'true']);
  console.log(`  ${passwortLogin.status !== 0 ? '✓' : '✖'} Anmeldung mit Passwort wird abgelehnt`);
  console.log(`  ${!rootErreichbar() ? '✓' : '✖'} Anmeldung als root von außen wird abgelehnt`);
  for (const [port, soll] of [[22, true], [80, null], [443, null], [8000, null], [3306, false], [5432, false], [6379, false]]) {
    const offen = await portOffen(port);
    if (soll === null) console.log(`  · Port ${port}: ${offen ? 'offen' : 'zu'}${port === 8000 && offen ? ' (nur für freigegebene Adressen, siehe dashboard-schliessen)' : ''}`);
    else console.log(`  ${offen === soll ? '✓' : '✖'} Port ${port} ${soll ? 'offen' : 'zu'}`);
  }
}

switch (befehl) {
  case 'absichern': {
    const stand = typeof a.stand === 'string' ? a.stand : neuesterStand();
    if (!mindestensCoolifyModus(stand)) abbrechen(`server-starter ${stand} kennt den Coolify-Modus nicht. Mindestens v${MINDEST_STAND.join('.')} verwenden.`);
    const sudoPasswort = brauche('ADMIN_SUDO_PASSWORT');
    if (sudoPasswort.length < 16) abbrechen('ADMIN_SUDO_PASSWORT ist zu kurz (der server-starter verlangt mindestens 16 Zeichen).');
    if (!rootErreichbar()) {
      abbrechen(
        `Anmeldung als root@${server} per Schlüssel klappt nicht. Ist der Server frisch und dein Schlüssel hinterlegt? ` +
          `Ist er schon abgesichert, nur noch: npm run einrichten:server-absichern -- audit --server ${server}`,
      );
    }
    const arbeitsrechner = eigeneAdresse('root');

    console.log(`▸ server-starter ${stand} auf den Server übertragen${typeof a.stand === 'string' ? '' : ' (neueste Veröffentlichung)'}`);
    const tar = spawnSync('gh', ['api', `repos/${SERVER_STARTER}/tarball/${stand}`], { maxBuffer: 64 * 1024 * 1024 });
    if (tar.status !== 0) abbrechen(`server-starter ${stand} nicht abrufbar (Zugriff auf ${SERVER_STARTER}?): ${tar.stderr.toString().slice(0, 300)}`);
    const auspacken = spawnSync('ssh', [...SSH_OPTIONEN, `root@${server}`, `rm -rf ${ZIEL} && mkdir -p ${ZIEL} && tar xz --strip-components=1 -C ${ZIEL}`], { input: tar.stdout });
    if (auspacken.status !== 0) abbrechen(`Übertragen fehlgeschlagen: ${auspacken.stderr.toString().slice(0, 300)}`);

    const ansible = ansibleVersion(stand);
    console.log(`▸ Ansible ${ansible} auf dem Server installieren (eigene Umgebung, einige Minuten)`);
    let r = fern(
      [
        'set -e',
        'export DEBIAN_FRONTEND=noninteractive',
        'apt-get update -qq',
        'apt-get install -y -qq python3-venv >/dev/null',
        `[ -x ${VENV}/bin/ansible-playbook ] || python3 -m venv ${VENV}`,
        `${VENV}/bin/pip install -q 'ansible==${ansible}'`,
        `cd ${ZIEL} && ${VENV}/bin/ansible-galaxy collection install -r requirements.yml >/dev/null`,
      ].join('\n'),
    );
    if (r.status !== 0) abbrechen(`Installation von Ansible fehlgeschlagen:\n${r.stderr}`);

    console.log('▸ Inventar schreiben (Coolify-Modus)');
    const einstellungen = {
      admin_user: admin,
      admin_ssh_keys: [oeffentlicherSchluessel()],
      admin_sudo_mode: 'password',
      // Den Login-Test macht dieses Skript vom Arbeitsrechner aus (dort liegt der private Schlüssel).
      admin_login_test: false,
      // Coolify-Modus des server-starter: Docker kommt vom server-starter, root nur aus dem Netz
      // von Coolify, Proxy (80, 443) öffentlich, Oberfläche und Terminal von Coolify zu.
      docker_enabled: true,
      coolify_enabled: true,
      docker_firewall_log_only: false,
      // Oberfläche von Coolify während der Einrichtung: nur dieser Arbeitsrechner.
      docker_firewall_trusted_sources: [arbeitsrechner],
      firewall_open_ports: [
        { port: 80, proto: 'tcp', comment: 'HTTP (Coolify-Proxy)' },
        { port: 443, proto: 'tcp', comment: 'HTTPS (Coolify-Proxy)' },
      ],
      fail2ban_enabled: true,
      timezone: 'Europe/Berlin',
      notify_url: typeof a.meldungen === 'string' ? a.meldungen : '',
    };
    const inventar = `[servers]\nplattform ansible_connection=local ansible_host=${server} ansible_python_interpreter=/usr/bin/python3\n`;
    const hostVars = Object.entries(einstellungen)
      .map(([k, v]) => `${k}: ${yaml(v)}`)
      .join('\n');
    r = fern(
      [
        'set -e',
        `cat > ${ZIEL}/inventory/hosts.ini <<'DMOS_ENDE'\n${inventar}DMOS_ENDE`,
        `mkdir -p ${ZIEL}/inventory/host_vars`,
        `cat > ${INVENTAR} <<'DMOS_ENDE'\n# Erzeugt von Digitalmacher-OS (scripts/einrichten/server-absichern.mjs)\n${hostVars}\nDMOS_ENDE`,
        `echo '${stand}' > ${ZIEL}/.dmos-stand`,
      ].join('\n'),
    );
    if (r.status !== 0) abbrechen(`Inventar schreiben fehlgeschlagen:\n${r.stderr}`);

    // sudo-Passwort nur für die Dauer des Laufs als Datei (600), über stdin übertragen
    const geheimDatei = '/root/.dmos-admin-passwort.yml';
    const geheimSchreiben = spawnSync('ssh', [...SSH_OPTIONEN, `root@${server}`, `umask 077 && cat > ${geheimDatei}`], {
      input: `admin_password: ${yaml(sudoPasswort)}\n`,
    });
    if (geheimSchreiben.status !== 0) abbrechen('sudo-Passwort konnte nicht übertragen werden.');

    try {
      console.log('▸ bootstrap.yml: Admin-Zugang anlegen');
      r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/bootstrap.yml -e ansible_user=root -e @${geheimDatei}`, { zeigen: true });
      if (r.status !== 0) abbrechen('bootstrap.yml ist fehlgeschlagen. Ausgabe oben lesen. Die root-Sitzung ist unverändert.');

      console.log(`▸ Login als ${admin} vom Arbeitsrechner aus testen (Schutz gegen Aussperren)`);
      const test = spawnSync('ssh', [...SSH_OPTIONEN, `${admin}@${server}`, "sudo -S -p '' true"], { input: `${sudoPasswort}\n` });
      if (test.status !== 0) {
        abbrechen(`Login als ${admin} oder sudo klappt nicht. Absicherung wird NICHT fortgesetzt, root-Zugang bleibt bestehen. Meldung: ${test.stderr.toString().slice(0, 300)}`);
      }
      console.log(`  ✓ Login als ${admin} und sudo funktionieren`);

      console.log('▸ site.yml: Absichern (SSH, Firewall, fail2ban, Kernel, automatische Updates, Docker, Docker-Firewall, Trivy)');
      r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/site.yml -e ansible_user=${admin} -e @${geheimDatei}`, { zeigen: true });
      if (r.status !== 0) abbrechen('site.yml ist fehlgeschlagen. Ausgabe oben lesen. Den Server nicht neu starten, bevor der Fehler geklärt ist.');
    } finally {
      // Nach site.yml ist root von außen gesperrt: dann räumt der Admin auf.
      if (fern(`rm -f ${geheimDatei}`).status !== 0) fern(`rm -f ${geheimDatei}`, { alsAdmin: true });
    }

    // Ab hier nur noch als Admin: root ist im Coolify-Modus von außen gesperrt.
    await audit({ alsAdmin: true });
    console.log(`  ${dockerFirewallScharf() ? '✓' : '✖'} Docker-Firewall verwirft nicht freigegebene Verbindungen`);

    // Erster Gruß des Servers über server-notify (Rolle notify des server-starter). Belegt zugleich,
    // dass Meldungen vom Server selbst ankommen, nicht nur vom Arbeitsrechner (Pflichtpunkt L7).
    if (typeof a.meldungen === 'string') {
      console.log('\n▸ Meldung vom Server ans Handy');
      const gruss = fern(
        `server-notify "Ich bin abgesichert 🛡️" "Hallo, hier spricht dein Server. Ab jetzt melde ich mich hier, wenn etwas nicht stimmt. Sonst arbeite ich still vor mich hin."`,
        { alsAdmin: true },
      );
      console.log(gruss.status === 0 ? '  ✓ verschickt. Ist sie auf dem Handy angekommen?' : '  ✖ nicht zugestellt. Adresse prüfen, Meldung im Journal: journalctl -t server-notify');
    }

    // Nach den Updates aus site.yml will Ubuntu oft neu starten. Jetzt, solange noch nichts läuft,
    // statt später mitten im Betrieb (Testlauf 17.11.2026).
    if (fern('test -f /var/run/reboot-required', { alsAdmin: true }).status === 0) {
      console.log('\n▸ Neustart nach den Updates (der Server ist gleich wieder da)');
      fern('systemd-run --on-active=3 /bin/systemctl reboot', { alsAdmin: true });
      await new Promise((r) => setTimeout(r, 30_000));
      let wieder = false;
      for (let i = 0; i < 30 && !wieder; i++) {
        wieder = adminErreichbar();
        if (!wieder) await new Promise((r) => setTimeout(r, 10_000));
      }
      console.log(wieder ? '  ✓ Server nach dem Neustart wieder erreichbar' : '  ✖ Server nach 5 Minuten nicht erreichbar. In der Hetzner Console nachsehen.');
    }

    console.log(`\nAbgesichert mit server-starter ${stand}. Ab jetzt: Anmeldung als ${admin} mit deinem Schlüssel, sudo mit dem Passwort aus den Zugängen.`);
    console.log('root ist von außen gesperrt. Docker ist installiert, der wöchentliche Scan (Trivy) ist eingerichtet.');
    console.log(`Die Oberfläche von Coolify ist nur von diesem Arbeitsrechner aus erreichbar (${arbeitsrechner}).`);
    console.log('Nächster Schritt: Coolify installieren, danach „coolify-anbinden“.');
    break;
  }

  case 'coolify-anbinden': {
    // Nach der Installation von Coolify: Erst jetzt gibt es das Docker-Netz „coolify“. Der SSH-Teil
    // des server-starter erlaubt root genau von dort, nur per Schlüssel. Von außen bleibt root gesperrt.
    if (fern('test -d /data/coolify/source', { alsAdmin: true }).status !== 0) {
      abbrechen('Coolify ist auf dem Server nicht installiert (/data/coolify/source fehlt). Erst: npm run einrichten:coolify-installieren');
    }
    console.log('▸ SSH-Teil des server-starter: root nur aus dem Netz von Coolify');
    const r = siteTeil('ssh');
    if (r.status !== 0) abbrechen('Der SSH-Teil ist fehlgeschlagen. Ausgabe oben lesen. Die bestehende Sitzung offen lassen.');

    if (!adminErreichbar()) abbrechen(`Neuer Login als ${admin} klappt nicht. Bestehende Sitzung offen lassen und über die Konsole des Anbieters prüfen.`);
    console.log(`  ✓ Login als ${admin} funktioniert weiter`);
    console.log(`  ${!rootErreichbar() ? '✓' : '✖'} root von außen bleibt gesperrt`);

    // So prüft es auch die Anleitung des server-starter (docs/bausteine/coolify.md, „Reihenfolge“).
    const probe = fern(
      [
        "ip=$(docker inspect coolify --format '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' | awk '{print $1}')",
        '[ -n "$ip" ] || { echo "Container coolify nicht gefunden" >&2; exit 3; }',
        'sshd -T -C user=root,host=coolify,addr="$ip" | grep -i "^permitrootlogin"',
      ].join('\n'),
      { alsAdmin: true },
    );
    const wert = (probe.stdout ?? '').toString().trim().toLowerCase();
    const erlaubt = /without-password|prohibit-password/.test(wert);
    console.log(`  ${erlaubt ? '✓' : '✖'} root aus dem Container von Coolify: nur per Schlüssel${wert ? ` (${wert})` : ''}`);
    if (!erlaubt) abbrechen(`Coolify darf sich nicht als root anmelden. ${(probe.stderr ?? '').toString().trim()} Ausgabe oben lesen (Hinweis „Docker-Netz coolify nicht gefunden“?).`);

    // Bei root nur noch den Schlüssel von Coolify behalten. Der eigene Schlüssel vom Anlegen des
    // Servers wird dort nicht mehr gebraucht; das Audit warnt ab zwei Schlüsseln.
    const schluessel = fern(
      [
        'set -e',
        'f=/root/.ssh/authorized_keys',
        'grep -q " coolify$" "$f" || { echo "Kein Schlüssel von Coolify bei root gefunden." >&2; exit 3; }',
        'grep " coolify$" "$f" > "$f.neu" && chmod 600 "$f.neu" && mv "$f.neu" "$f"',
      ].join('\n'),
      { alsAdmin: true },
    );
    console.log(schluessel.status === 0 ? '  ✓ Bei root steht nur noch der Schlüssel von Coolify' : `  ✖ ${(schluessel.stderr ?? '').toString().trim() || 'Schlüssel bei root nicht bereinigt.'}`);
    console.log('  Jetzt prüfen, ob Coolify den Server erreicht: npm run einrichten:coolify -- pruefen');
    break;
  }

  case 'dashboard-oeffnen':
  case 'dashboard-schliessen': {
    // Oberfläche (8000) und Terminal (6001, 6002) von Coolify sind über die Docker-Firewall zu.
    // Öffnen gibt sie nur für die Adresse dieses Arbeitsrechners frei (z. B. nach einem Wechsel
    // der eigenen Adresse während der Einrichtung), Schließen nimmt jede Freigabe weg.
    const quellen = befehl === 'dashboard-oeffnen' ? [eigeneAdresse(admin)] : [];
    setzeImInventar({ docker_firewall_trusted_sources: quellen });
    console.log(`▸ Docker-Firewall: Oberfläche von Coolify ${quellen.length ? `nur für ${quellen[0]}` : 'für niemanden von außen'}`);
    const r = siteTeil('docker_firewall');
    if (r.status !== 0) abbrechen('docker_firewall ist fehlgeschlagen. Ausgabe oben lesen.');
    const scharf = dockerFirewallScharf();
    console.log(`  ${scharf ? '✓' : '✖'} Docker-Firewall verwirft nicht freigegebene Verbindungen`);
    for (const port of [80, 443]) console.log(`  ${(await portOffen(port)) ? '✓' : '✖'} Port ${port} von außen erreichbar`);
    if (!scharf) abbrechen('Die Regeln sind nicht scharf. Ausgabe oben lesen.');
    if (!quellen.length) console.log('  Coolify ist jetzt nur noch über seine Domain erreichbar. Prüfen, ob Plattform und Coolify dort antworten.');
    break;
  }

  case 'bereinigen':
  case 'root-begrenzen':
  case 'docker-firewall':
    console.log(`„${befehl}“ entfällt. Der Coolify-Modus des server-starter erledigt das:`);
    console.log('  - nach der Installation von Coolify: coolify-anbinden');
    console.log('  - sobald Coolify unter eigener Domain läuft: dashboard-schliessen');
    break;

  case 'audit':
    await audit({ alsAdmin: !rootErreichbar() });
    break;

  default:
    console.log('Aufruf: npm run einrichten:server-absichern -- absichern | coolify-anbinden | dashboard-oeffnen | dashboard-schliessen | audit --server <ip>');
}
