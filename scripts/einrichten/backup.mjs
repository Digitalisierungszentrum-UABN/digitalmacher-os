// Backup der Plattform mit dem Backup-Baustein des server-starter (borgmatic), Ziel Hetzner Storage Box.
//
//   npm run einrichten:backup -- einrichten --server <ip> [--admin admin] [--healthcheck <url>]
//   npm run einrichten:backup -- sichern --server <ip>          ein Backup sofort laufen lassen
//   npm run einrichten:backup -- restore-test --server <ip>     Restore-Test mit Probe in einer frischen Datenbank
//
// „einrichten“ läuft zweimal (Entscheidung 17.11.2026):
//   - direkt nach der Installation von Coolify: Storage Box, Schlüssel, Backup von Coolify selbst
//     (/data/coolify, Datenbank von Coolify) und /etc. Alles, wobei die Person etwas tun muss.
//   - nach dem ersten Ausrollen der Plattform erneut: nimmt Datenbank und Dateien der Plattform
//     dazu und macht den Restore-Test mit Probe. Die Person muss dafür nichts tun.
// Ablauf:
//   1. Backup-Schlüssel auf dem Server anlegen (dort, wo ihn der server-starter erwartet)
//   2. Storage Box bei Hetzner bestellen bzw. vorhandene nehmen, mit diesem Schlüssel
//   3. Datenbank der Plattform (Coolify-API) und Volume suchen; fehlen sie noch, ohne sie weiter
//   4. Inventar auf dem Server ergänzen, Baustein „backup“ des server-starter einrichten
//   5. erstes Backup, dann Restore-Test (mit Probe, sobald es die Plattform gibt)
//
// Liest ADMIN_SUDO_PASSWORT, BACKUP_PASSPHRASE, HETZNER_TOKEN und COOLIFY_URL/COOLIFY_TOKEN aus
// den Zugängen und zeigt keinen davon an. Ungetestet gegen echte Konten.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { namenHinweis, plattformNamen } from '../lib/kurzname.mjs';
import { brauche } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, aufruf, pflicht, warten } from './lib/werkzeug.mjs';

const ZIEL = '/opt/server-starter';
const VENV = '/opt/server-starter-venv';
const HOST_VARS = `${ZIEL}/inventory/host_vars/plattform.yml`;
const SCHLUESSEL = '/root/.ssh/id_ed25519_backup'; // Pfad und Kommentar wie im server-starter (roles/backup)
// Namen aus dem Kurznamen der Plattform (docs/plattform.md), sonst „plattform“. Gleich wie in coolify.mjs.
const PN = plattformNamen();
const KURZ = PN.kurz;
const STORAGE_BOX_NAME = `backup-${KURZ}`;

const befehl = process.argv[2];
const a = argumente();
const server = pflicht(a, 'server', '1.2.3.4');
const admin = a.admin ?? 'admin';
const SSH = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'ControlPath=none'];

/** Befehl als root auf dem Server (über den Admin-User und sudo; Passwort per stdin). */
function fern(skript, { zeigen = false } = {}) {
  const passwort = brauche('ADMIN_SUDO_PASSWORT');
  const r = spawnSync('ssh', [...SSH, `${admin}@${server}`, "sudo -S -p '' bash -s"], {
    input: `${passwort}\n${skript}\n`,
    encoding: 'utf8',
    stdio: zeigen ? ['pipe', 'inherit', 'inherit'] : 'pipe',
    maxBuffer: 64 * 1024 * 1024,
  });
  return r;
}

function oderAbbrechen(r, was) {
  if (r.status !== 0) abbrechen(`${was} ist fehlgeschlagen.${r.stderr ? `\n${r.stderr.trim().slice(-1500)}` : ''}`);
  return (r.stdout ?? '').trim();
}

/** Läuft ein Playbook des server-starter auf dem Server, Geheimnisse nur kurz als Datei (600). */
function playbook(datei, zusatz = '', geheimnisse = {}) {
  // Ohne Geheimnisse „{}“ schreiben: Eine leere Datei lehnt ansible-playbook bei -e @datei ab
  // („could not be made into a dictionary“).
  const yaml =
    Object.entries(geheimnisse)
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
      .join('\n') || '{}';
  const tmp = '/root/.dmos-geheim.yml';
  return fern(
    [
      'set -e',
      `umask 077; cat > ${tmp} <<'DMOS_ENDE'\n${yaml}\nDMOS_ENDE`,
      `trap 'rm -f ${tmp}' EXIT`,
      `cd ${ZIEL} && ${VENV}/bin/ansible-playbook ${datei} -e ansible_user=${admin} -e @${tmp} ${zusatz}`,
    ].join('\n'),
    { zeigen: true },
  );
}

async function storageBox(pubKey) {
  const token = brauche('HETZNER_TOKEN');
  const api = (m, p, d) => aufruf('https://api.hetzner.com/v1', token, m, p, d);
  let { storage_boxes: boxen } = await api('GET', `/storage_boxes?name=${STORAGE_BOX_NAME}`);
  if (!boxen.length) {
    console.log(`▸ Storage Box „${STORAGE_BOX_NAME}“ bei Hetzner bestellen (mit dem Schlüssel des Servers)`);
    const tmp = mkdtempSync(join(tmpdir(), 'dmos-'));
    try {
      writeFileSync(join(tmp, 'server.pub'), `${pubKey}\n`);
      const skript = join(dirname(fileURLToPath(import.meta.url)), 'hetzner.mjs');
      const r = spawnSync(process.execPath, [skript, 'storage-box', '--name', STORAGE_BOX_NAME, '--ssh-datei', join(tmp, 'server.pub')], { stdio: 'inherit' });
      if (r.status !== 0) abbrechen('Die Storage Box konnte nicht angelegt werden.');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  } else {
    console.log(`▸ Storage Box „${STORAGE_BOX_NAME}“ gibt es schon`);
  }
  for (let i = 0; i < 60; i++) {
    ({ storage_boxes: boxen } = await api('GET', `/storage_boxes?name=${STORAGE_BOX_NAME}`));
    const b = boxen[0];
    if (b?.status === 'active' && b.username && b.server) return b;
    await warten(5000);
  }
  abbrechen('Die Storage Box ist nach fünf Minuten noch nicht bereit. Später erneut ausführen.');
}

async function datenbankContainer() {
  if (typeof a['db-container'] === 'string') return a['db-container'];
  const basis = `${brauche('COOLIFY_URL').replace(/\/+$/, '')}/api/v1`;
  const dbs = await aufruf(basis, brauche('COOLIFY_TOKEN'), 'GET', '/databases');
  const db = (Array.isArray(dbs) ? dbs : []).find((d) => d.name === `${KURZ}-datenbank`);
  return db?.uuid ?? null; // Coolify benennt den Container der Datenbank nach ihrer uuid; null = noch nicht eingerichtet
}

async function restoreTest({ mitPlattform = true } = {}) {
  console.log('▸ Restore-Test des server-starter (neuestes Archiv zurückholen, Dumps prüfen)');
  const r = playbook('playbooks/restore-test.yml', `-e restore_cleanup=${mitPlattform ? 'false' : 'true'}`);
  if (r.status !== 0) abbrechen('Der Restore-Test des server-starter ist fehlgeschlagen. Ausgabe oben lesen.');
  if (!mitPlattform) {
    console.log('  ✓ Archiv lässt sich zurückholen. Die Probe mit der Datenbank der Plattform folgt nach dem ersten Ausrollen.');
    return;
  }

  console.log('▸ Probe: Dump in eine frische Test-Datenbank einspielen und Einträge zählen');
  const probe = fern(
    [
      'set -e',
      'dir=$(ls -dt /var/tmp/restore-test-* | head -1)',
      'dump=$(find "$dir" -name "*-postgres.sql.gz" ! -name "*-globals.sql.gz" | head -1)',
      '[ -n "$dump" ] || { echo "Kein Datenbank-Dump im Archiv gefunden." >&2; exit 3; }',
      'quelle=$(basename "$dump" | sed "s/-postgres.sql.gz$//")',
      'bild=$(docker inspect -f "{{.Config.Image}}" "$quelle" 2>/dev/null || echo postgres:17-alpine)',
      'docker rm -f dmos-restore-test >/dev/null 2>&1 || true',
      'docker run -d --name dmos-restore-test -e POSTGRES_PASSWORD=restore-test "$bild" >/dev/null',
      'for i in $(seq 1 30); do docker exec dmos-restore-test pg_isready -U postgres >/dev/null 2>&1 && break; sleep 2; done',
      'zcat "$dump" | docker exec -i dmos-restore-test psql -q -U postgres -d postgres >/dev/null',
      'tabellen=$(docker exec dmos-restore-test psql -tA -U postgres -d postgres -c "select count(*) from information_schema.tables where table_schema=\'public\'")',
      'nutzer=$(docker exec dmos-restore-test psql -tA -U postgres -d postgres -c "select count(*) from nutzer" 2>/dev/null || echo "keine Tabelle nutzer")',
      'docker rm -f dmos-restore-test >/dev/null',
      'rm -rf "$dir"',
      'echo "tabellen=$tabellen nutzer=$nutzer"',
    ].join('\n'),
  );
  const ergebnis = oderAbbrechen(probe, 'Die Probe in der Test-Datenbank');
  const tabellen = Number(ergebnis.match(/tabellen=(\d+)/)?.[1] ?? 0);
  if (tabellen < 1) abbrechen(`Die Test-Datenbank ist nach dem Einspielen leer (${ergebnis}).`);
  const heute = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  console.log(`  ✓ Dump eingespielt: ${ergebnis.replace('tabellen=', '').replace(' nutzer=', ' Tabellen, Personen in „nutzer“: ')}`);
  console.log(`\nRestore-Test bestanden am ${heute}. Bitte in docs/plattform.md unter „Dienste“ eintragen (Letzter Restore-Test).`);
}

switch (befehl) {
  case 'einrichten': {
    brauche('BACKUP_PASSPHRASE');
    console.log(`${namenHinweis(PN)}: Storage Box ${STORAGE_BOX_NAME}`);
    console.log('▸ Backup-Schlüssel auf dem Server');
    const pubKey = oderAbbrechen(
      fern(`[ -f ${SCHLUESSEL} ] || ssh-keygen -q -t ed25519 -N "" -C "backup@plattform" -f ${SCHLUESSEL}\ncat ${SCHLUESSEL}.pub`),
      'Anlegen des Backup-Schlüssels',
    ).split('\n').pop();

    const box = await storageBox(pubKey);
    const repository = `ssh://${box.username}@${box.server}:23/./backups/${KURZ}`;

    // borg init legt nur das letzte Verzeichnis an. Auf einer neuen Storage Box fehlt „backups“,
    // dann meldet borg „The parent path of the repo directory does not exist“.
    // Die eingeschränkte Shell der Storage Box kennt einzelne Befehle, keine Verkettung.
    // -n: ssh darf das Skript auf stdin nicht mitlesen.
    // Eine frische Box ist bei Hetzner schon „active“, ihr Name aber noch etwa eine Minute
    // unbekannt („Could not resolve hostname“, Testlauf 17.11.2026). Bis zu 5 Minuten warten.
    console.log(`▸ Warten, bis ${box.server} vom Server aus erreichbar ist`);
    oderAbbrechen(
      fern(`for i in $(seq 1 60); do getent hosts ${box.server} >/dev/null && exit 0; sleep 5; done; echo "Name nach 5 Minuten noch unbekannt" >&2; exit 1`),
      'Namensauflösung der Storage Box',
    );

    console.log('▸ Ordner „backups“ auf der Storage Box');
    oderAbbrechen(
      fern(
        `out=$(ssh -n -p 23 -i ${SCHLUESSEL} -o BatchMode=yes -o StrictHostKeyChecking=accept-new ` +
          `${box.username}@${box.server} mkdir backups 2>&1) || echo "$out" | grep -qi 'exist' || { echo "$out" >&2; exit 1; }`,
      ),
      'Anlegen des Ordners auf der Storage Box',
    );

    console.log('▸ Datenbank und Dateien der Plattform suchen');
    const container = await datenbankContainer();
    const volume = oderAbbrechen(
      fern(`docker volume ls --format '{{.Name}}' | grep -m1 '${KURZ}-dateien' || true`),
      'Suche nach dem Volume',
    );
    // Läuft der Container der Datenbank? Vor dem ersten Ausrollen gibt es ihn noch nicht.
    const dbLaeuft = container
      ? oderAbbrechen(fern(`docker ps --format '{{.Names}}' | grep -qx '${container}' && echo ja || true`), 'Suche nach der Datenbank') === 'ja'
      : false;
    const mitPlattform = Boolean(dbLaeuft && volume);
    console.log(
      mitPlattform
        ? '  ✓ Plattform gefunden: Datenbank und Dateien kommen ins Backup'
        : '  · Plattform noch nicht ausgerollt: vorerst Coolify und /etc. Nach dem ersten Ausrollen diesen Befehl erneut ausführen.',
    );
    // Coolify selbst mitsichern (Entscheidung 17.11.2026): /data/coolify enthält APP_KEY
    // (source/.env, verschlüsselt die Geheimnisse in der Datenbank von Coolify), SSH-Schlüssel und
    // Proxy-Einstellungen. Dazu ein Dump der Datenbank von Coolify. Beides zusammen braucht die
    // Wiederherstellung laut Doku von Coolify („Back up Coolify“). Eigene Dumps von Coolify unter
    // /data/coolify/backups sind dann doppelt und bleiben draußen.
    const coolifyNutzer = oderAbbrechen(
      fern(`docker ps --format '{{.Names}}' | grep -qx coolify-db && sed -n 's/^DB_USERNAME=//p' /data/coolify/source/.env | tr -d "\\"'" || true`),
      'Suche nach der Datenbank von Coolify',
    );
    const dumps = mitPlattform ? [{ container, user: 'postgres', database: 'postgres' }] : [];
    if (coolifyNutzer) dumps.push({ container: 'coolify-db', user: coolifyNutzer, database: 'coolify' });
    else console.log('  ! Datenbank von Coolify nicht gefunden, sie wird nicht gesichert.');
    const quellen = ['/etc', '/opt/stacks', '/var/backups/staging', ...(mitPlattform ? [`/var/lib/docker/volumes/${volume}/_data`] : []), '/data/coolify'];

    // Beim zweiten Lauf die Adresse für healthchecks.io behalten, wenn sie nicht erneut angegeben ist.
    const healthcheck =
      typeof a.healthcheck === 'string'
        ? a.healthcheck
        : oderAbbrechen(fern(`sed -n 's/^backup_healthcheck_url: //p' ${HOST_VARS} | head -1`), 'Lesen des Inventars').replace(/^"|"$/g, '');
    const ausnahmen = ['/data/coolify/backups'];

    console.log('▸ Inventar ergänzen');
    const zeilen = [
      '# --- Backup (Digitalmacher-OS, scripts/einrichten/backup.mjs) ---',
      'backup_enabled: true',
      `backup_repository: ${JSON.stringify(repository)}`,
      `backup_source_directories: ${JSON.stringify(quellen)}`,
      `backup_exclude_patterns: ${JSON.stringify(ausnahmen)}`,
      `backup_postgres_dumps: ${JSON.stringify(dumps)}`,
      `backup_healthcheck_url: ${JSON.stringify(healthcheck)}`,
    ];
    oderAbbrechen(
      fern(
        [
          'set -e',
          `sed -i '/^# --- Backup (Digitalmacher-OS/,$d' ${HOST_VARS}`,
          `cat >> ${HOST_VARS} <<'DMOS_ENDE'\n${zeilen.join('\n')}\nDMOS_ENDE`,
        ].join('\n'),
      ),
      'Ergänzen des Inventars',
    );

    console.log('▸ Baustein „backup“ des server-starter einrichten');
    const r = playbook('playbooks/site.yml', '--tags backup', {
      admin_password: brauche('ADMIN_SUDO_PASSWORT'),
      backup_passphrase: brauche('BACKUP_PASSPHRASE'),
    });
    if (r.status !== 0) abbrechen('Einrichten des Backups ist fehlgeschlagen. Ausgabe oben lesen.');

    console.log('▸ Erstes Backup (kann einige Minuten dauern)');
    oderAbbrechen(fern('systemctl start backup.service && date -d @"$(cat /var/lib/backup/last-success)" "+%d.%m.%Y %H:%M"'), 'Das erste Backup');
    console.log('  ✓ Backup gelaufen');

    await restoreTest({ mitPlattform });
    console.log(`\nBackup eingerichtet: täglich um 0.30 Uhr, verschlüsselt, auf der Storage Box${mitPlattform ? ', mit der Plattform' : ', vorerst ohne die Plattform'}.`);
    if (!mitPlattform) console.log('Nach dem ersten Ausrollen der Plattform: npm run einrichten:backup -- einrichten --server <ip> (nimmt sie dazu, mit Restore-Test).');
    console.log('Die Passphrase (BACKUP_PASSPHRASE) muss im Passwort-Manager liegen. Ohne sie ist das Backup wertlos, wenn der Server weg ist.');
    break;
  }

  case 'sichern':
    oderAbbrechen(fern('systemctl start backup.service && date -d @"$(cat /var/lib/backup/last-success)" "+%d.%m.%Y %H:%M"'), 'Das Backup');
    console.log('✓ Backup gelaufen');
    break;

  case 'restore-test':
    await restoreTest();
    break;

  default:
    console.log('Aufruf: npm run einrichten:backup -- einrichten | sichern | restore-test --server <ip>');
}
