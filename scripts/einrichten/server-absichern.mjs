// Sichert den Server mit dem server-starter ab, der dafür AUF DEM SERVER läuft.
// Auf dem Arbeitsrechner braucht es kein Ansible und kein WSL, kein zweites Repo, keine zweite Sitzung.
//
//   npm run einrichten:server-absichern -- absichern --server <ip> [--admin admin] [--stand v0.3.0] [--meldungen <ntfy-url>]
//   npm run einrichten:server-absichern -- bereinigen --server <ip>    (nach der Installation von Coolify)
//   npm run einrichten:server-absichern -- root-begrenzen --server <ip>   (root nur aus dem Docker-Netz, nach „bereinigen“)
//   npm run einrichten:server-absichern -- docker-firewall --server <ip>  (nach der Installation von Coolify und „port-8000-schliessen“)
//   npm run einrichten:server-absichern -- audit --server <ip>
//
// Ablauf von „absichern“ (frischer Server, Login als root per Schlüssel):
//   1. server-starter in der festen Version vom Arbeitsrechner auf den Server übertragen (gh, auch für ein privates Repo)
//   2. Ansible in genau der Version, mit der der server-starter getestet wird, in eine eigene Umgebung installieren
//   3. Inventar schreiben (Lauf lokal auf dem Server), sudo-Passwort nur kurz als Datei mit Rechten 600
//   4. Übergang für Coolify (bis der server-starter einen Coolify-Modus hat): root nur per Schlüssel statt gar nicht
//   5. bootstrap.yml, dann Login als Admin vom Arbeitsrechner aus testen (Schutz gegen Aussperren), dann site.yml
//   6. audit.yml und Prüfung von außen
//
// Liest ADMIN_SUDO_PASSWORT aus den Zugängen (npm run geheimnisse), zeigt es nie an.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { brauche } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, pflicht } from './lib/werkzeug.mjs';

const SERVER_STARTER = 'Innolizer-GmbH/server-starter';
const STANDARD_STAND = 'v0.3.0';
const ANSIBLE_VERSION = '14.5.0'; // wie in .github/workflows/ci.yml des server-starter (v0.3.0)
const ZIEL = '/opt/server-starter';
const VENV = '/opt/server-starter-venv';

const befehl = process.argv[2];
const a = argumente();
const server = pflicht(a, 'server', '1.2.3.4');
const admin = a.admin ?? 'admin';
const SSH_OPTIONEN = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'ControlPath=none'];

/** Befehl auf dem Server. Als root, sonst als Admin mit sudo (Passwort per stdin, nie auf der Kommandozeile). */
function fern(skript, { eingabe, zeigen = false, alsAdmin = false } = {}) {
  const passwort = alsAdmin ? brauche('ADMIN_SUDO_PASSWORT') : null;
  const ziel = alsAdmin ? `${admin}@${server}` : `root@${server}`;
  const aufruf = alsAdmin ? `sudo -S -p '' bash -s` : 'bash -s';
  // Skript und Eingabe gehen über stdin: zuerst ggf. das sudo-Passwort, dann das Skript.
  const stdin = `${passwort ? `${passwort}\n` : ''}${skript}\n`;
  const r = spawnSync('ssh', [...SSH_OPTIONEN, ziel, aufruf], {
    input: eingabe ? undefined : stdin,
    encoding: eingabe ? undefined : 'utf8',
    stdio: zeigen ? ['pipe', 'inherit', 'inherit'] : 'pipe',
    maxBuffer: 64 * 1024 * 1024,
  });
  return r;
}

function rootErreichbar() {
  return spawnSync('ssh', [...SSH_OPTIONEN, `root@${server}`, 'true']).status === 0;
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

async function audit({ alsAdmin }) {
  console.log('\n▸ Audit des server-starter');
  const r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/audit.yml 2>&1`, { alsAdmin });
  const ausgabe = (r.stdout ?? '').toString();
  const zeilen = ausgabe.split('\n').filter((z) => /FAILED|failed=|fatal:|"msg":|Hinweis|ok:/.test(z));
  for (const z of zeilen.slice(-40)) console.log(`  ${z.trim().slice(0, 240)}`);

  // Übergang bis zum Coolify-Modus: Das Audit bricht am SSH-Punkt ab, weil root per Schlüssel
  // erlaubt ist, und prüft den Rest nicht. Dann den SSH-Punkt hier ohne die root-Regel prüfen
  // und das Audit ab dem nächsten Prüfpunkt fortsetzen.
  if (ausgabe.includes('sshd erlaubt mehr als Schlüssel-Login')) {
    console.log('\n▸ SSH-Punkt ohne die gewollte root-Abweichung');
    const t = (fern('sshd -T 2>/dev/null', { alsAdmin }).stdout ?? '').toString().toLowerCase();
    // sshd -T gibt Listen wie allowusers als eine Zeile je Eintrag aus.
    const wert = (k) => [...t.matchAll(new RegExp(`^${k} (.+)$`, 'gm'))].map((m) => m[1].trim()).join(' ') || undefined;
    const pruefpunkte = [
      ['Passwort-Login aus', wert('passwordauthentication') === 'no'],
      ['Tastatur-Login aus', wert('kbdinteractiveauthentication') === 'no'],
      ['root nur per Schlüssel', ['prohibit-password', 'without-password', 'no'].includes(wert('permitrootlogin'))],
      ['AllowUsers gesetzt', !!wert('allowusers')],
    ];
    for (const [name, ok] of pruefpunkte) console.log(`  ${ok ? '✓' : '✖'} ${name}`);
    console.log(`    (permitrootlogin ${wert('permitrootlogin') ?? '?'}, allowusers ${wert('allowusers') ?? '?'})`);

    console.log('\n▸ Audit ab dem nächsten Prüfpunkt');
    const rest = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/audit.yml --start-at-task 'sudo-Regeln des Admin-Users' 2>&1`, { alsAdmin });
    const restZeilen = (rest.stdout ?? '').toString().split('\n').filter((z) => /FAILED|failed=|fatal:|"msg":|WARN|Hinweis|ok:/.test(z));
    for (const z of restZeilen.slice(-60)) console.log(`  ${z.trim().slice(0, 240)}`);
  }
  console.log('\n  Bekannte, gewollte Abweichungen bis zum Coolify-Modus des server-starter:');
  console.log('  - root darf sich per Schlüssel anmelden (Coolify braucht das)');
  console.log('  - bei root liegt der Schlüssel von Coolify');
  console.log('  Alles andere, was das Audit bemängelt, ist ein echter Befund.');

  console.log('\n▸ Prüfung von außen');
  const passwortLogin = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'PreferredAuthentications=password', '-o', 'PubkeyAuthentication=no', '-o', 'ConnectTimeout=10', `root@${server}`, 'true']);
  console.log(`  ${passwortLogin.status !== 0 ? '✓' : '✖'} Anmeldung mit Passwort wird abgelehnt`);
  for (const [port, soll] of [[22, true], [80, null], [443, null], [8000, null], [3306, false], [5432, false], [6379, false]]) {
    const offen = await portOffen(port);
    if (soll === null) console.log(`  · Port ${port}: ${offen ? 'offen' : 'zu'}`);
    else console.log(`  ${offen === soll ? '✓' : '✖'} Port ${port} ${soll ? 'offen' : 'zu'}`);
  }
}

switch (befehl) {
  case 'absichern': {
    const stand = a.stand ?? STANDARD_STAND;
    const sudoPasswort = brauche('ADMIN_SUDO_PASSWORT');
    if (sudoPasswort.length < 16) abbrechen('ADMIN_SUDO_PASSWORT ist zu kurz (der server-starter verlangt mindestens 16 Zeichen).');
    if (!rootErreichbar()) {
      abbrechen(
        `Anmeldung als root@${server} per Schlüssel klappt nicht. Ist der Server frisch und dein Schlüssel hinterlegt? ` +
          `Ist er schon abgesichert, nur noch: npm run einrichten:server-absichern -- audit --server ${server}`,
      );
    }

    console.log(`▸ server-starter ${stand} auf den Server übertragen`);
    const tar = spawnSync('gh', ['api', `repos/${SERVER_STARTER}/tarball/${stand}`], { maxBuffer: 64 * 1024 * 1024 });
    if (tar.status !== 0) abbrechen(`server-starter ${stand} nicht abrufbar (Zugriff auf ${SERVER_STARTER}?): ${tar.stderr.toString().slice(0, 300)}`);
    const auspacken = spawnSync('ssh', [...SSH_OPTIONEN, `root@${server}`, `rm -rf ${ZIEL} && mkdir -p ${ZIEL} && tar xz --strip-components=1 -C ${ZIEL}`], { input: tar.stdout });
    if (auspacken.status !== 0) abbrechen(`Übertragen fehlgeschlagen: ${auspacken.stderr.toString().slice(0, 300)}`);

    console.log(`▸ Ansible ${ANSIBLE_VERSION} auf dem Server installieren (eigene Umgebung, einige Minuten)`);
    let r = fern(
      [
        'set -e',
        'export DEBIAN_FRONTEND=noninteractive',
        'apt-get update -qq',
        'apt-get install -y -qq python3-venv >/dev/null',
        `[ -x ${VENV}/bin/ansible-playbook ] || python3 -m venv ${VENV}`,
        `${VENV}/bin/pip install -q 'ansible==${ANSIBLE_VERSION}'`,
        `cd ${ZIEL} && ${VENV}/bin/ansible-galaxy collection install -r requirements.yml >/dev/null`,
      ].join('\n'),
    );
    if (r.status !== 0) abbrechen(`Installation von Ansible fehlgeschlagen:\n${r.stderr}`);

    console.log('▸ Inventar schreiben');
    const einstellungen = {
      admin_user: admin,
      admin_ssh_keys: [oeffentlicherSchluessel()],
      admin_sudo_mode: 'password',
      // Den Login-Test macht dieses Skript vom Arbeitsrechner aus (dort liegt der private Schlüssel).
      admin_login_test: false,
      // Übergang für Coolify: Schlüssel von root nicht leeren, root in AllowUsers.
      admin_purge_root_keys: false,
      ssh_allow_users_extra: ['root'],
      firewall_open_ports: [
        { port: 80, proto: 'tcp', comment: 'HTTP (Coolify-Proxy)' },
        { port: 443, proto: 'tcp', comment: 'HTTPS (Coolify-Proxy)' },
      ],
      // Docker installiert Coolify selbst.
      docker_enabled: false,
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
        `cat > ${ZIEL}/inventory/host_vars/plattform.yml <<'DMOS_ENDE'\n# Erzeugt von Digitalmacher-OS (scripts/einrichten/server-absichern.mjs)\n${hostVars}\nDMOS_ENDE`,
        // Übergang für Coolify: dieser Drop-in kommt alphabetisch vor 00-hardening.conf des server-starter.
        // Bei sshd gilt der erste Wert. So bleibt root nur per Schlüssel erlaubt, Passwörter bleiben aus.
        `cat > /etc/ssh/sshd_config.d/00-coolify.conf <<'DMOS_ENDE'\n# Digitalmacher-OS: Coolify verbindet sich als root per Schlüssel mit diesem Server.\n# Übergang, bis der server-starter einen Coolify-Modus hat.\nPermitRootLogin prohibit-password\nDMOS_ENDE`,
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

      console.log('▸ site.yml: Absichern (SSH, Firewall, fail2ban, Kernel, automatische Updates)');
      r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/site.yml -e ansible_user=${admin} -e @${geheimDatei}`, { zeigen: true });
      if (r.status !== 0) abbrechen('site.yml ist fehlgeschlagen. Ausgabe oben lesen. Den Server nicht neu starten, bevor der Fehler geklärt ist.');
    } finally {
      fern(`rm -f ${geheimDatei}`);
    }

    await audit({ alsAdmin: false });

    // Erster Gruß des Servers über server-notify (Rolle notify des server-starter). Belegt zugleich,
    // dass Meldungen vom Server selbst ankommen, nicht nur vom Arbeitsrechner (Pflichtpunkt L7).
    if (typeof a.meldungen === 'string') {
      console.log('\n▸ Meldung vom Server ans Handy');
      const gruss = fern(
        `server-notify "Ich bin abgesichert 🛡️" "Hallo, hier spricht dein Server. Ab jetzt melde ich mich hier, wenn etwas nicht stimmt. Sonst arbeite ich still vor mich hin."`,
      );
      console.log(gruss.status === 0 ? '  ✓ verschickt. Ist sie auf dem Handy angekommen?' : '  ✖ nicht zugestellt. Adresse prüfen, Meldung im Journal: journalctl -t server-notify');
    }

    // Nach den Updates aus site.yml will Ubuntu oft neu starten. Jetzt, solange noch nichts läuft,
    // statt später mitten im Betrieb (Testlauf 17.11.2026).
    if (fern('test -f /var/run/reboot-required').status === 0) {
      console.log('\n▸ Neustart nach den Updates (der Server ist gleich wieder da)');
      fern('systemd-run --on-active=3 /bin/systemctl reboot');
      await new Promise((r) => setTimeout(r, 30_000));
      let wieder = false;
      for (let i = 0; i < 30 && !wieder; i++) {
        wieder = spawnSync('ssh', [...SSH_OPTIONEN, `${admin}@${server}`, 'true']).status === 0;
        if (!wieder) await new Promise((r) => setTimeout(r, 10_000));
      }
      console.log(wieder ? '  ✓ Server nach dem Neustart wieder erreichbar' : '  ✖ Server nach 5 Minuten nicht erreichbar. In der Hetzner Console nachsehen.');
    }

    console.log(`\nAbgesichert. Ab jetzt: Anmeldung als ${admin} mit deinem Schlüssel, sudo mit dem Passwort aus den Zugängen.`);
    console.log('Nächster Schritt: Coolify installieren, danach „bereinigen“.');
    break;
  }

  case 'bereinigen': {
    // Nach der Installation von Coolify: bei root nur noch den Schlüssel von Coolify behalten.
    const r = fern(
      [
        'set -e',
        'f=/root/.ssh/authorized_keys',
        'grep -q " coolify$" "$f" || { echo "Kein Schlüssel von Coolify bei root gefunden. Erst Coolify installieren." >&2; exit 3; }',
        'grep " coolify$" "$f" > "$f.neu" && chmod 600 "$f.neu" && mv "$f.neu" "$f"',
        'echo "Bei root steht nur noch der Schlüssel von Coolify."',
      ].join('\n'),
      { alsAdmin: true },
    );
    if (r.status !== 0) abbrechen(r.stderr.toString().trim() || 'Bereinigen fehlgeschlagen.');
    console.log(`✓ ${r.stdout.toString().trim()}`);
    console.log(`  Du selbst meldest dich ab jetzt nur noch als ${admin} an.`);
    break;
  }

  case 'root-begrenzen': {
    // root darf sich nur noch aus dem Server selbst anmelden (Docker-Netz, localhost), nicht von außen.
    // Coolify verbindet sich aus seinem Container (10.0.x.x) über host.docker.internal.
    // Schutz gegen Aussperren: Vorher wird ein automatisches Zurücksetzen in 3 Minuten geplant.
    // Erst wenn der neue Login als admin klappt, wird es abgebrochen.
    const liste = ['root@10.0.0.0/8', 'root@127.0.0.1'];
    const datei = '/etc/ssh/sshd_config.d/00-hardening.conf';
    const inventar = `${ZIEL}/inventory/host_vars/plattform.yml`;
    let r = fern(
      [
        'set -e',
        `cp ${datei} ${datei}.vor-begrenzung`,
        `systemd-run --quiet --unit dmos-ssh-zurueck --on-active=180 /bin/sh -c 'cp ${datei}.vor-begrenzung ${datei} && systemctl reload ssh'`,
        `sed -i -E 's|^AllowUsers .*|AllowUsers ${admin} ${liste.join(' ')}|' ${datei}`,
        `if ! sshd -t; then cp ${datei}.vor-begrenzung ${datei}; systemctl stop dmos-ssh-zurueck.timer || true; echo "sshd -t meldet einen Fehler, nichts geändert." >&2; exit 4; fi`,
        'systemctl reload ssh',
      ].join('\n'),
      { alsAdmin: true },
    );
    if (r.status !== 0) abbrechen(r.stderr.toString().trim() || 'Ändern fehlgeschlagen.');
    console.log(`▸ AllowUsers ${admin} ${liste.join(' ')} gesetzt, sshd neu geladen. Zurücksetzen in 3 Minuten ist geplant.`);

    const test = spawnSync('ssh', [...SSH_OPTIONEN, `${admin}@${server}`, 'true']);
    if (test.status !== 0) {
      abbrechen(`Neuer Login als ${admin} klappt nicht. Der Server setzt die Änderung in 3 Minuten von selbst zurück. Meldung: ${test.stderr.toString().slice(0, 300)}`);
    }
    console.log(`  ✓ Neuer Login als ${admin} funktioniert`);

    r = fern(
      [
        'set -e',
        'systemctl stop dmos-ssh-zurueck.timer',
        // Im Inventar festhalten, damit ein späterer Lauf des server-starter die Begrenzung behält.
        `sed -i -E 's|^ssh_allow_users_extra:.*|ssh_allow_users_extra: ${yaml(liste)}|' ${inventar}`,
        `rm -f ${datei}.vor-begrenzung`,
        "sshd -T | grep -i '^allowusers' | tr '\\n' ' '",
      ].join('\n'),
      { alsAdmin: true },
    );
    if (r.status !== 0) abbrechen(`Abschluss fehlgeschlagen (die Änderung wird in 3 Minuten zurückgesetzt): ${r.stderr.toString().trim()}`);
    console.log('  ✓ Zurücksetzen abgebrochen, Inventar des server-starter angepasst');
    console.log(`  Wirksam: ${r.stdout.toString().trim()}`);
    console.log('  Jetzt prüfen, ob Coolify den Server weiter erreicht.');
    break;
  }

  case 'docker-firewall': {
    // Docker veröffentlicht Container-Ports an der Firewall des Servers (UFW) vorbei. Bei Coolify sind
    // das 8000, 6001, 6002 und 8080 auf allen Adressen. Die Firewall bei Hetzner hält sie zu, ein
    // Server im Haus oder bei einem anderen Anbieter hätte sie offen (Testlauf 17.11.2026).
    // Die Rolle docker_firewall des server-starter füllt dafür die Kette DOCKER-USER. Öffentlich bleibt
    // nur Traefik (Ports im Container: 80, 443, 443/udp für HTTP/3). Coolify selbst ist danach nur
    // noch über seine Domain erreichbar, deshalb erst nach „port-8000-schliessen“ ausführen.
    const inventar = `${ZIEL}/inventory/host_vars/plattform.yml`;
    const werte = {
      docker_firewall_public_ports: [
        { port: 80, proto: 'tcp' },
        { port: 443, proto: 'tcp' },
        { port: 443, proto: 'udp' },
      ],
      docker_firewall_log_only: false,
    };
    let r = fern(
      ['set -e', ...Object.entries(werte).map(([k, v]) => `sed -i '/^${k}:/d' ${inventar} && echo '${k}: ${yaml(v)}' >> ${inventar}`)].join('\n'),
      { alsAdmin: true },
    );
    if (r.status !== 0) abbrechen(`Inventar anpassen fehlgeschlagen: ${r.stderr.toString().trim()}`);
    console.log('▸ docker_firewall des server-starter: nur 80 und 443 (Traefik) öffentlich');
    // docker_enabled nur für diesen Lauf: Docker hat Coolify installiert, die Rolle docker läuft nicht mit.
    r = fern(`cd ${ZIEL} && ${VENV}/bin/ansible-playbook playbooks/site.yml --tags docker_firewall -e docker_enabled=true -e ansible_user=${admin}`, { alsAdmin: true, zeigen: true });
    if (r.status !== 0) abbrechen('docker_firewall ist fehlgeschlagen. Ausgabe oben lesen.');
    const kette = (fern('iptables -S DOCKER-USER', { alsAdmin: true }).stdout ?? '').toString();
    const scharf = /-j DROP/.test(kette);
    console.log(`  ${scharf ? '✓' : '✖'} DOCKER-USER verwirft nicht freigegebene Verbindungen`);
    for (const port of [80, 443]) console.log(`  ${(await portOffen(port)) ? '✓' : '✖'} Port ${port} von außen erreichbar`);
    if (!scharf) abbrechen('Die Regeln sind nicht scharf. Ausgabe oben lesen.');
    console.log('  Jetzt prüfen, ob Plattform und Coolify über ihre Domains erreichbar sind.');
    break;
  }

  case 'audit':
    await audit({ alsAdmin: !rootErreichbar() });
    break;

  default:
    console.log('Aufruf: npm run einrichten:server-absichern -- absichern | bereinigen | root-begrenzen | docker-firewall | audit --server <ip>');
}
