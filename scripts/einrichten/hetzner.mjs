// Einrichtung bei Hetzner per API. Liest HETZNER_TOKEN aus den Zugängen, zeigt ihn nie an.
//
//   npm run einrichten:hetzner -- pruefen
//   npm run einrichten:hetzner -- ssh-schluessel --datei ~/.ssh/id_ed25519.pub [--name arbeitsrechner]
//   npm run einrichten:hetzner -- firewall [--name <kurzname>] [--coolify-einrichtung]
//   npm run einrichten:hetzner -- port-8000-schliessen [--name <kurzname>]
//   npm run einrichten:hetzner -- server [--name <kurzname>] [--typ <typ>] [--ort <ort>] [--image ubuntu-24.04] [--ssh-schluessel arbeitsrechner] [--firewall <kurzname>]
//   npm run einrichten:hetzner -- dns --zone firma.de --name <subdomain> --ip 1.2.3.4
//
// <kurzname>: aus docs/plattform.md (Vision), sonst „plattform“ (scripts/lib/kurzname.mjs).
//   npm run einrichten:hetzner -- storage-box --name backup [--typ bx11] [--ort fsn1] [--ssh-datei ~/.ssh/id_ed25519.pub]
//   npm run einrichten:hetzner -- status
//
// Quellen: docs.hetzner.cloud (cloud.spec.json, hetzner.spec.json), Stand November 2026.
// Ungetestet gegen ein echtes Konto, Ergebnis beim ersten Lauf prüfen.

import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { namenHinweis, plattformNamen } from '../lib/kurzname.mjs';
import { brauche, passwortErzeugen, setzen } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, aufruf, pflicht, warten } from './lib/werkzeug.mjs';

const CLOUD = 'https://api.hetzner.cloud/v1';
const KONSOLE = 'https://api.hetzner.com/v1';
const token = brauche('HETZNER_TOKEN');
const cloud = (m, p, d) => aufruf(CLOUD, token, m, p, d);
const a = argumente();
const { kurz: KURZ } = plattformNamen(); // Standardname für Server und Firewall
const befehl = process.argv[2];

const pfad = (p) => p.replace(/^~/, homedir());

async function aktionAbwarten(aktion, basis = CLOUD) {
  // Cloud: /actions/{id}. Storage Boxes (api.hetzner.com): /storage_boxes/actions/{id}.
  const pfadAktion = basis === CLOUD ? '/actions/' : '/storage_boxes/actions/';
  for (let i = 0; i < 120 && aktion && aktion.status === 'running'; i++) {
    await warten(2000);
    aktion = (await aufruf(basis, token, 'GET', `${pfadAktion}${aktion.id}`)).action;
  }
  if (aktion?.status === 'error') abbrechen(`Hetzner meldet einen Fehler: ${JSON.stringify(aktion.error)}`);
}

function regeln(mit8000) {
  const ueberall = ['0.0.0.0/0', '::/0'];
  const ports = [
    ['22', 'SSH'],
    ['80', 'HTTP'],
    ['443', 'HTTPS'],
    ...(mit8000 ? [['8000', 'Coolify bis zur eigenen Domain']] : []),
  ];
  return ports.map(([port, beschreibung]) => ({ direction: 'in', protocol: 'tcp', port, source_ips: ueberall, description: beschreibung }));
}

/**
 * Servertypen mit 4–8 GB, die in Deutschland jetzt bestellbar sind, günstigster zuerst.
 * Verfügbarkeit steht seit 2026 direkt am Servertyp (locations[].available). Der frühere Weg über
 * /datacenters ist abgeschaltet (HTTP 410, Hetzner-Changelog).
 */
async function bestellbar() {
  const { locations } = await cloud('GET', '/locations');
  const { server_types } = await cloud('GET', '/server_types?per_page=50');
  const deutsch = new Set(locations.filter((l) => l.country === 'DE').map((l) => l.name));
  return server_types
    .filter((t) => t.memory >= 4 && t.memory <= 8 && !t.deprecation)
    .map((t) => {
      const orte = (t.locations ?? []).filter((l) => l.available && !l.deprecation && deutsch.has(l.name)).map((l) => l.name);
      const preis = Number(t.prices?.find((p) => orte.includes(p.location))?.price_monthly?.net ?? NaN);
      return { typ: t, orte, preis };
    })
    .filter((e) => e.orte.length)
    .sort((x, y) => (x.preis || 1e9) - (y.preis || 1e9));
}

switch (befehl) {
  case 'pruefen': {
    const liste = await bestellbar();
    console.log('Schlüssel gültig.');
    console.log('\nServer mit 4–8 GB in Deutschland, jetzt bestellbar (günstigster zuerst):');
    for (const { typ: t, orte, preis } of liste) {
      console.log(`  ${t.name.padEnd(8)} ${t.cores} CPU, ${t.memory} GB, ${t.disk} GB, ${t.architecture}, ab ${Number.isNaN(preis) ? '?' : preis.toFixed(2)} € netto/Monat, Orte: ${orte.join(', ')}`);
    }
    if (!liste.length) console.log('  gerade keiner. Später erneut prüfen oder einen anderen Typ in der Hetzner Console wählen.');
    break;
  }

  case 'ssh-schluessel': {
    const datei = pfad(pflicht(a, 'datei', '~/.ssh/id_ed25519.pub'));
    if (!datei.endsWith('.pub')) abbrechen('Nur den ÖFFENTLICHEN Schlüssel angeben (Datei endet auf .pub).');
    const name = a.name ?? 'arbeitsrechner';
    const public_key = readFileSync(datei, 'utf8').trim();
    try {
      await cloud('POST', '/ssh_keys', { name, public_key });
      console.log(`SSH-Schlüssel „${name}“ hinterlegt.`);
    } catch (e) {
      if (e.status === 409) console.log(`SSH-Schlüssel „${name}“ ist schon hinterlegt.`);
      else throw e;
    }
    break;
  }

  case 'firewall': {
    const name = a.name ?? KURZ;
    const { firewalls } = await cloud('GET', `/firewalls?name=${encodeURIComponent(name)}`);
    if (firewalls.length) {
      await cloud('POST', `/firewalls/${firewalls[0].id}/actions/set_rules`, { rules: regeln(!!a['coolify-einrichtung']) });
      console.log(`Firewall „${name}“ aktualisiert.`);
    } else {
      await cloud('POST', '/firewalls', { name, rules: regeln(!!a['coolify-einrichtung']) });
      console.log(`Firewall „${name}“ angelegt.`);
    }
    console.log(`Offen: 22, 80, 443${a['coolify-einrichtung'] ? ', 8000 (nur bis Coolify unter eigener Domain läuft)' : ''}. Alles andere ist zu.`);
    break;
  }

  case 'port-8000-schliessen': {
    const name = a.name ?? KURZ;
    const { firewalls } = await cloud('GET', `/firewalls?name=${encodeURIComponent(name)}`);
    if (!firewalls.length) abbrechen(`Firewall „${name}“ nicht gefunden.`);
    await cloud('POST', `/firewalls/${firewalls[0].id}/actions/set_rules`, { rules: regeln(false) });
    console.log('Port 8000 geschlossen. Offen sind nur noch 22, 80 und 443.');
    break;
  }

  case 'server': {
    const name = a.name ?? KURZ;
    if (!a.name) console.log(namenHinweis());
    const { servers } = await cloud('GET', `/servers?name=${encodeURIComponent(name)}`);
    if (servers.length) {
      const s = servers[0];
      console.log(`Server „${name}“ gibt es schon: ${s.public_net.ipv4?.ip ?? '–'} (${s.status}).`);
      break;
    }
    // Ohne Angabe: günstigster jetzt bestellbarer Typ mit 4–8 GB in Deutschland und sein erster Ort.
    let typ = a.typ;
    let ort = a.ort;
    if (!typ) {
      const [erster] = await bestellbar();
      if (!erster) abbrechen('Gerade ist kein passender Servertyp in Deutschland bestellbar. Später erneut versuchen.');
      typ = erster.typ.name;
      ort ??= erster.orte[0];
      console.log(`Gewählt: ${typ} in ${ort} (günstigster bestellbarer Typ).`);
    }
    const erg = await cloud('POST', '/servers', {
      name,
      server_type: typ,
      image: a.image ?? 'ubuntu-24.04',
      location: ort ?? 'nbg1',
      ssh_keys: [a['ssh-schluessel'] ?? 'arbeitsrechner'],
      firewalls: a.firewall === false ? [] : [{ firewall: await firewallId(a.firewall ?? KURZ) }],
      start_after_create: true,
    });
    await aktionAbwarten(erg.action);
    console.log(`Server „${name}“ angelegt und gestartet.`);
    console.log(`  IPv4: ${erg.server.public_net.ipv4?.ip ?? '–'}`);
    console.log(`  IPv6: ${erg.server.public_net.ipv6?.ip ?? '–'}`);
    console.log('  Anmeldung nur per SSH-Schlüssel (kein root-Passwort, weil ein Schlüssel hinterlegt ist).');
    break;
  }

  case 'dns': {
    const zone = pflicht(a, 'zone', 'firma.de');
    const name = pflicht(a, 'name', KURZ);
    const ip = pflicht(a, 'ip', '1.2.3.4');
    const typ = ip.includes(':') ? 'AAAA' : 'A';
    try {
      await cloud('GET', `/zones/${encodeURIComponent(zone)}`);
    } catch (e) {
      if (e.status === 404) {
        abbrechen(
          `Die Zone ${zone} liegt nicht bei Hetzner. Entweder die Nameserver der Domain zu Hetzner umziehen ` +
            `oder den Eintrag beim bisherigen Anbieter von Hand anlegen (docs/anleitungen/dns-von-hand.md).`,
        );
      }
      throw e;
    }
    const pfadRr = `/zones/${encodeURIComponent(zone)}/rrsets/${encodeURIComponent(name)}/${typ}`;
    try {
      await cloud('GET', pfadRr);
      await cloud('POST', `${pfadRr}/actions/set_records`, { records: [{ value: ip }] });
      console.log(`DNS: ${name}.${zone} ${typ} ${ip} (aktualisiert).`);
    } catch (e) {
      if (e.status !== 404) throw e;
      await cloud('POST', `/zones/${encodeURIComponent(zone)}/rrsets`, { name, type: typ, ttl: 3600, records: [{ value: ip }] });
      console.log(`DNS: ${name}.${zone} ${typ} ${ip} (angelegt).`);
    }
    console.log('Bis der Eintrag überall bekannt ist, können einige Minuten vergehen.');
    break;
  }

  case 'storage-box': {
    const name = pflicht(a, 'name', 'backup');
    const vorhanden = await aufruf(KONSOLE, token, 'GET', `/storage_boxes?name=${encodeURIComponent(name)}`);
    if (vorhanden.storage_boxes?.length) {
      const b = vorhanden.storage_boxes[0];
      console.log(`Storage Box „${name}“ gibt es schon: ${b.username}@${b.server} (${b.status}).`);
      break;
    }
    const passwort = await passwortErzeugen(32);
    const ssh = a['ssh-datei'] ? [readFileSync(pfad(a['ssh-datei']), 'utf8').trim()] : [];
    const erg = await aufruf(
      KONSOLE,
      token,
      'POST',
      '/storage_boxes',
      {
        name,
        storage_box_type: a.typ ?? 'bx11',
        location: a.ort ?? 'fsn1',
        password: passwort,
        ssh_keys: ssh,
        access_settings: { ssh_enabled: true, reachable_externally: true, samba_enabled: false, webdav_enabled: false },
      },
      [passwort],
    );
    setzen('STORAGE_BOX_PASSWORT', passwort);
    await aktionAbwarten(erg.action, KONSOLE);
    console.log(`Storage Box „${name}“ bestellt. Das Passwort liegt in den Zugängen (STORAGE_BOX_PASSWORT).`);
    console.log(`  Benutzer: ${erg.storage_box?.username ?? 'folgt nach der Einrichtung'}  Server: ${erg.storage_box?.server ?? 'folgt'}`);
    console.log('  Zugang per SSH auf Port 23. Bitte das Passwort auch in den Passwort-Manager übernehmen.');
    break;
  }

  case 'status': {
    const { servers } = await cloud('GET', '/servers');
    const { firewalls } = await cloud('GET', '/firewalls');
    console.log('Server:');
    for (const s of servers) console.log(`  ${s.name}: ${s.server_type.name}, ${s.location?.name ?? '–'},${s.public_net.ipv4?.ip ?? '–'}, ${s.status}`);
    console.log('Firewalls:');
    for (const f of firewalls) console.log(`  ${f.name}: Ports ${f.rules.map((r) => r.port).join(', ')}`);
    try {
      const { storage_boxes } = await aufruf(KONSOLE, token, 'GET', '/storage_boxes');
      console.log('Storage Boxes:');
      for (const b of storage_boxes) console.log(`  ${b.name}: ${b.storage_box_type?.name ?? ''}, ${b.status}`);
    } catch {
      console.log('Storage Boxes: nicht abrufbar.');
    }
    break;
  }

  default:
    console.log('Aufruf: npm run einrichten:hetzner -- pruefen | ssh-schluessel | firewall | port-8000-schliessen | server | dns | storage-box | status');
}

async function firewallId(name) {
  const { firewalls } = await cloud('GET', `/firewalls?name=${encodeURIComponent(name)}`);
  if (!firewalls.length) abbrechen(`Firewall „${name}“ fehlt. Zuerst: npm run einrichten:hetzner -- firewall --coolify-einrichtung`);
  return firewalls[0].id;
}
