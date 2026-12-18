// Einrichtung der Plattform in Coolify per API. Liest COOLIFY_URL und COOLIFY_TOKEN sowie die
// Werte für die Plattform (SITZUNG_GEHEIMNIS, SMTP_*) aus den Zugängen, zeigt keinen davon an.
//
//   npm run einrichten:coolify -- pruefen
//   npm run einrichten:coolify -- einrichten --repo <besitzer>/<repo> --domain plattform.firma.de --admin vorname@firma.de [--branch main]
//   npm run einrichten:coolify -- ausrollen [--nur api|web]
//   npm run einrichten:coolify -- status
//   npm run einrichten:coolify -- warten             (wartet auf ein laufendes Ausrollen, z. B. nach einem Push)
//
// Jeder Schritt prüft, ob es das schon gibt. Mehrfach ausführen ist ungefährlich.
// Quellen: openapi.json und Quellcode von Coolify v4.6.0. Ungetestet gegen eine echte Instanz:
// beim ersten Lauf besonders custom_network_aliases, Deploy Key und Webhook prüfen.

import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { namenHinweis, plattformNamen } from '../lib/kurzname.mjs';
import { brauche, lesen } from '../lib/zugaenge.mjs';
import { abbrechen, argumente, aufruf, pflicht, warten } from './lib/werkzeug.mjs';

const BASIS = `${brauche('COOLIFY_URL').replace(/\/+$/, '')}/api/v1`;
const token = brauche('COOLIFY_TOKEN');
const api = (m, p, d, geheim) => aufruf(BASIS, token, m, p, d, geheim);
const a = argumente();
const befehl = process.argv[2];

// Namen aus dem Kurznamen der Plattform (docs/plattform.md, Vision), sonst „plattform“ wie bei älteren
// Installationen. Die Skripte finden Vorhandenes über diese Namen wieder; backup.mjs nutzt dieselben.
const PN = plattformNamen();
const KURZ = PN.kurz;
const NAMEN = { projekt: PN.gesetzt ? PN.name : 'Plattform', datenbank: `${KURZ}-datenbank`, api: `${KURZ}-api`, web: `${KURZ}-web`, schluessel: 'github-deploy-key' };
const INTERN_API = NAMEN.api; // interner Name der API im Netz von Coolify

async function finde(liste, name) {
  const eintraege = await api('GET', liste);
  return (Array.isArray(eintraege) ? eintraege : eintraege?.data ?? []).find((e) => e.name === name);
}

function gh(args, eingabe) {
  const r = spawnSync('gh', args, { encoding: 'utf8', input: eingabe });
  if (r.status !== 0) throw new Error(`gh ${args.slice(0, 3).join(' ')}: ${(r.stderr || r.stdout).trim().slice(0, 300)}`);
  return r.stdout;
}

switch (befehl) {
  case 'pruefen': {
    const version = await api('GET', '/version');
    const server = await api('GET', '/servers');
    console.log(`Verbindung zu Coolify steht, Version ${typeof version === 'string' ? version : JSON.stringify(version)}.`);
    console.log(`Server in Coolify: ${server.map((s) => s.name).join(', ') || 'keiner'}`);
    // Schreibrecht testen: „Validate“ ohne install ändert nichts, braucht aber „write“.
    // Ohne diesen Test fiel ein Token ohne Schreibrecht erst mitten im Einrichten auf (Testlauf 17.11.2026).
    if (server[0]) {
      try {
        await api('POST', `/servers/${server[0].uuid}/validate`, {});
        console.log(`✓ Schlüssel darf schreiben, Server „${server[0].name}“ wird geprüft.`);
        // Ergebnis der Prüfung abwarten: Erreicht Coolify den Server noch (z. B. nach coolify-anbinden)?
        await warten(15_000);
        const s = await api('GET', `/servers/${server[0].uuid}`);
        const erreichbar = s.settings?.is_reachable ?? s.is_reachable;
        const nutzbar = s.settings?.is_usable ?? s.is_usable;
        console.log(`  ${erreichbar && nutzbar ? '✓' : '✖'} Coolify erreicht den Server (erreichbar: ${erreichbar ? 'ja' : 'nein'}, nutzbar: ${nutzbar ? 'ja' : 'nein'})`);
        if (!(erreichbar && nutzbar)) abbrechen('Coolify erreicht den Server nicht. In Coolify unter Servers → localhost „Validate“ ansehen.');
      } catch (e) {
        if (e.status === 403) abbrechen('Dem Schlüssel fehlt das Recht „write“. In Coolify unter Keys & Tokens einen neuen anlegen, mit „read“, „write“ und „deploy“, dann neu eintragen.');
        throw e;
      }
    }
    break;
  }

  case 'einrichten': {
    const repo = pflicht(a, 'repo', 'firma/plattform');
    const domain = pflicht(a, 'domain', 'plattform.firma.de').replace(/^https?:\/\//, '').replace(/\/+$/, '');
    const admin = pflicht(a, 'admin', 'vorname@firma.de');
    const branch = a.branch ?? 'main';
    const z = lesen();
    for (const n of ['SITZUNG_GEHEIMNIS', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_ABSENDER']) brauche(n);

    // 1. Server und Projekt
    const server = (await api('GET', '/servers')).find((s) => (a.server ? s.name === a.server : true));
    if (!server) abbrechen('Kein Server in Coolify gefunden.');
    console.log(namenHinweis(PN));
    let projekt = await finde('/projects', NAMEN.projekt);
    if (!projekt) projekt = await api('POST', '/projects', { name: NAMEN.projekt, description: 'Digitalmacher-OS' });
    console.log(`✓ Projekt „${NAMEN.projekt}“`);
    const ort = { server_uuid: server.uuid, project_uuid: projekt.uuid, environment_name: 'production' };

    // 2. Datenbank
    let db = await finde('/databases', NAMEN.datenbank);
    if (!db) {
      await api('POST', '/databases/postgresql', { ...ort, name: NAMEN.datenbank, is_public: false, instant_deploy: true });
      for (let i = 0; i < 10 && !db; i++) {
        await warten(2000);
        db = await finde('/databases', NAMEN.datenbank);
      }
      if (!db) abbrechen('Die Datenbank wurde angelegt, ist aber nicht auffindbar. In Coolify nachsehen.');
    }
    const dbDetails = await api('GET', `/databases/${db.uuid}`);
    const datenbankUrl = dbDetails.internal_db_url;
    if (!datenbankUrl) {
      abbrechen('Die interne Adresse der Datenbank fehlt in der Antwort. Der Coolify-Token braucht das Recht „read:sensitive“.');
    }
    console.log(`✓ Datenbank „${NAMEN.datenbank}“ (nur intern erreichbar)`);

    // 3. Deploy Key: Schlüssel erzeugen, privat zu Coolify, öffentlich zu GitHub (nur lesend)
    let schluessel = await finde('/security/keys', NAMEN.schluessel);
    if (!schluessel) {
      const ordner = mkdtempSync(join(tmpdir(), 'dmos-'));
      try {
        const datei = join(ordner, 'deploy');
        execFileSync('ssh-keygen', ['-t', 'ed25519', '-N', '', '-C', 'coolify-deploy', '-f', datei, '-q']);
        const privat = readFileSync(datei, 'utf8');
        schluessel = await api('POST', '/security/keys', { name: NAMEN.schluessel, description: `Lesezugriff auf ${repo}`, private_key: privat }, [privat]);
        gh(['repo', 'deploy-key', 'add', `${datei}.pub`, '--repo', repo, '--title', 'Coolify (nur lesen)']);
      } finally {
        rmSync(ordner, { recursive: true, force: true });
      }
    }
    console.log('✓ Deploy Key (Coolify darf das Repo lesen, nicht schreiben)');

    // 4. Apps
    const webhookGeheimnis = randomBytes(24).toString('hex');
    const gemeinsam = {
      ...ort,
      private_key_uuid: schluessel.uuid,
      git_repository: `git@github.com:${repo}.git`,
      git_branch: branch,
      build_pack: 'dockerfile',
      base_directory: '/',
      is_auto_deploy_enabled: true,
      redact_all_env_values_in_logs: true,
      manual_webhook_secret_github: webhookGeheimnis,
      health_check_enabled: true,
      health_check_method: 'GET',
      health_check_scheme: 'http',
      // Nicht „localhost“ (Standard von Coolify): Im Alpine-Container löst wget localhost zuerst
      // als ::1 auf, die Dienste lauschen aber auf 0.0.0.0. Ergebnis wäre „Connection refused“.
      health_check_host: '127.0.0.1',
      instant_deploy: false,
    };
    const apps = {
      api: {
        ...gemeinsam,
        name: NAMEN.api,
        description: 'Backend, ohne öffentliche Domain',
        dockerfile_location: '/deploy/api.Dockerfile',
        ports_exposes: '3001',
        autogenerate_domain: false,
        custom_network_aliases: INTERN_API,
        health_check_path: '/api/health',
        health_check_port: '3001',
        health_check_start_period: 90,
      },
      web: {
        ...gemeinsam,
        name: NAMEN.web,
        description: 'Oberfläche und Weg zur API',
        dockerfile_location: '/deploy/web.Dockerfile',
        ports_exposes: '3000',
        domains: `https://${domain}`,
        is_force_https_enabled: true,
        health_check_path: '/gesund',
        health_check_port: '3000',
      },
    };
    const uuids = {};
    for (const [rolle, daten] of Object.entries(apps)) {
      const vorhanden = await finde('/applications', daten.name);
      if (vorhanden) {
        uuids[rolle] = vorhanden.uuid;
        // Healthcheck bei jedem Lauf angleichen, damit Korrekturen auch bestehende Apps erreichen.
        const healthcheck = Object.fromEntries(Object.entries(daten).filter(([k]) => k.startsWith('health_check_')));
        await api('PATCH', `/applications/${vorhanden.uuid}`, { manual_webhook_secret_github: webhookGeheimnis, ...healthcheck }, [webhookGeheimnis]);
        console.log(`✓ App „${daten.name}“ gibt es schon`);
      } else {
        uuids[rolle] = (await api('POST', '/applications/private-deploy-key', daten, [webhookGeheimnis])).uuid;
        console.log(`✓ App „${daten.name}“ angelegt`);
      }
    }

    // 5. Umgebungsvariablen (Werte nie ausgeben)
    const zeile = (key, value) => ({ key, value: String(value ?? ''), is_literal: true, is_preview: false });
    const apiEnv = [
      zeile('DATABASE_URL', datenbankUrl),
      zeile('SITZUNG_GEHEIMNIS', z.SITZUNG_GEHEIMNIS),
      zeile('PLATTFORM_ADRESSE', `https://${domain}`),
      zeile('ERSTER_ADMIN_EMAIL', admin),
      zeile('SMTP_HOST', z.SMTP_HOST),
      zeile('SMTP_PORT', z.SMTP_PORT),
      zeile('SMTP_BENUTZER', z.SMTP_BENUTZER),
      zeile('SMTP_PASSWORT', z.SMTP_PASSWORT),
      zeile('SMTP_ABSENDER', z.SMTP_ABSENDER),
      zeile('DATEIEN_PFAD', '/data/dateien'),
      zeile('PORT', '3001'),
    ];
    const geheim = [datenbankUrl, z.SITZUNG_GEHEIMNIS, z.SMTP_PASSWORT].filter(Boolean);
    await api('PATCH', `/applications/${uuids.api}/envs/bulk`, { data: apiEnv }, geheim);
    await api('PATCH', `/applications/${uuids.web}/envs/bulk`, { data: [zeile('API_INTERN_ADRESSE', `http://${INTERN_API}:3001`), zeile('PORT', '3000')] });
    console.log(`✓ Umgebungsvariablen (API: ${apiEnv.length}, Web: 2)`);

    // 6. Dauerhaftes Volume für hochgeladene Dateien
    // Coolify antwortet auf ein doppeltes Volume mit 500. Deshalb vorher nachsehen.
    const vorhandeneVolumes = await api('GET', `/applications/${uuids.api}/storages`).catch(() => null);
    if (vorhandeneVolumes && JSON.stringify(vorhandeneVolumes).includes('"/data/dateien"')) {
      console.log('✓ Volume /data/dateien gibt es schon');
    } else {
      try {
        await api('POST', `/applications/${uuids.api}/storages`, { type: 'persistent', name: `${KURZ}-dateien`, mount_path: '/data/dateien' });
        console.log('✓ Volume /data/dateien angelegt');
      } catch (e) {
        if ([409, 422].includes(e.status)) console.log('✓ Volume /data/dateien gibt es schon');
        else throw e;
      }
    }

    // 7. Webhook bei GitHub, damit ein Push automatisch ausrollt
    const ziel = `${brauche('COOLIFY_URL').replace(/\/+$/, '')}/webhooks/source/github/events/manual`;
    try {
      const hooks = JSON.parse(gh(['api', `repos/${repo}/hooks`]));
      const alt = hooks.find((h) => h.config?.url === ziel);
      if (alt) gh(['api', '-X', 'DELETE', `repos/${repo}/hooks/${alt.id}`]);
      gh(['api', '-X', 'POST', `repos/${repo}/hooks`, '--input', '-'], JSON.stringify({
        name: 'web',
        active: true,
        events: ['push'],
        config: { url: ziel, content_type: 'json', secret: webhookGeheimnis, insecure_ssl: '0' },
      }));
      console.log('✓ Webhook bei GitHub (Push auf main rollt automatisch aus)');
    } catch (e) {
      console.log(`! Webhook bei GitHub nicht angelegt: ${e.message}`);
      console.log('  Ausrollen geht trotzdem: npm run einrichten:coolify -- ausrollen');
    }

    console.log(`\nFertig eingerichtet. Interner Name der API: ${INTERN_API}. Nächster Schritt: npm run einrichten:coolify -- ausrollen`);
    break;
  }

  case 'ausrollen': {
    const reihenfolge = a.nur ? [a.nur] : ['api', 'web']; // immer erst API, dann Web
    for (const rolle of reihenfolge) {
      const app = await finde('/applications', NAMEN[rolle]);
      if (!app) abbrechen(`App ${NAMEN[rolle]} fehlt. Zuerst: npm run einrichten:coolify -- einrichten …`);
      const { deployments } = await api('POST', `/deploy?uuid=${app.uuid}`);
      const id = deployments?.[0]?.deployment_uuid;
      if (!id) abbrechen(`Coolify hat kein Ausrollen für ${NAMEN[rolle]} gestartet.`);
      process.stdout.write(`${NAMEN[rolle]}: wird gebaut und ausgerollt `);
      let stand;
      for (let i = 0; i < 180; i++) {
        await warten(10_000);
        stand = await api('GET', `/deployments/${id}`);
        if (['finished', 'failed', 'cancelled-by-user'].includes(stand.status)) break;
        process.stdout.write('.');
      }
      console.log(` ${stand?.status ?? 'unbekannt'}`);
      if (stand?.status !== 'finished') {
        let zeilen = [];
        try {
          zeilen = (typeof stand.logs === 'string' ? JSON.parse(stand.logs) : stand.logs ?? []).filter((l) => !l.hidden).map((l) => l.output);
        } catch {
          zeilen = String(stand?.logs ?? '').split('\n');
        }
        console.log('Letzte Zeilen aus dem Log (Werte von Umgebungsvariablen sind geschwärzt):');
        for (const z of zeilen.slice(-40)) console.log(`  ${String(z).slice(0, 300)}`);
        abbrechen(`Ausrollen von ${NAMEN[rolle]} ist nicht gelungen. Siehe docs/fehlerbilder.md.`);
      }
    }
    break;
  }

  case 'warten': {
    // Wartet je App auf das letzte Ausrollen (z. B. nach einem Push) und meldet das Ergebnis.
    let fehlgeschlagen = false;
    for (const rolle of ['api', 'web']) {
      const app = await finde('/applications', NAMEN[rolle]);
      if (!app) {
        console.log(`${NAMEN[rolle]}: nicht angelegt`);
        continue;
      }
      process.stdout.write(`${NAMEN[rolle]}: `);
      let letztes;
      for (let i = 0; i < 180; i++) {
        letztes = (await api('GET', `/deployments/applications/${app.uuid}?take=1`))?.deployments?.[0];
        if (!letztes || !['queued', 'in_progress'].includes(letztes.status)) break;
        process.stdout.write('.');
        await warten(10_000);
      }
      const commit = letztes?.commit ? ` (Commit ${String(letztes.commit).slice(0, 7)})` : '';
      console.log(` ${letztes?.status ?? 'noch nie ausgerollt'}${commit}`);
      if (letztes && letztes.status !== 'finished') fehlgeschlagen = true;
    }
    if (fehlgeschlagen) abbrechen('Ein Ausrollen ist nicht gelungen. Details: npm run einrichten:coolify -- ausrollen, siehe docs/fehlerbilder.md.');
    break;
  }

  case 'status': {
    for (const rolle of ['api', 'web']) {
      const app = await finde('/applications', NAMEN[rolle]);
      if (!app) {
        console.log(`${NAMEN[rolle]}: nicht angelegt`);
        continue;
      }
      const d = await api('GET', `/applications/${app.uuid}`);
      console.log(`${NAMEN[rolle]}: ${d.status ?? 'unbekannt'}${d.fqdn ? `, ${d.fqdn}` : ', keine öffentliche Domain'}`);
    }
    const db = await finde('/databases', NAMEN.datenbank);
    console.log(`${NAMEN.datenbank}: ${db ? (db.status ?? 'vorhanden') : 'nicht angelegt'}`);
    break;
  }

  default:
    console.log('Aufruf: npm run einrichten:coolify -- pruefen | einrichten | ausrollen | warten | status');
}
