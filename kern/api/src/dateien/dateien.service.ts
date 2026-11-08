import { Injectable, NotFoundException } from '@nestjs/common';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { konfig } from '../konfiguration';

/**
 * Hochgeladene Dateien liegen auf dem dauerhaften Volume (DATEIEN_PFAD, Standard /data/dateien),
 * je Bereich ein Unterordner: "kern" oder die id eines Moduls. Das Volume gehört ins Backup.
 */
@Injectable()
export class DateienService {
  private pfad(bereich: string, name: string): string {
    if (!/^[a-z0-9-]+$/.test(bereich)) throw new Error(`Ungültiger Bereich: ${bereich}`);
    if (!/^[A-Za-z0-9._-]+$/.test(name) || name.startsWith('.')) {
      throw new Error(`Ungültiger Dateiname: ${name}`);
    }
    const basis = resolve(konfig().dateienPfad, bereich);
    const ziel = resolve(basis, name);
    if (!ziel.startsWith(basis + sep)) throw new Error('Ungültiger Pfad');
    return ziel;
  }

  async speichern(bereich: string, name: string, inhalt: Buffer): Promise<void> {
    const ziel = this.pfad(bereich, name);
    await mkdir(join(ziel, '..'), { recursive: true });
    await writeFile(ziel, inhalt);
  }

  async lesen(bereich: string, name: string): Promise<Buffer> {
    try {
      return await readFile(this.pfad(bereich, name));
    } catch {
      throw new NotFoundException('Datei nicht gefunden');
    }
  }

  async loeschen(bereich: string, name: string): Promise<void> {
    await rm(this.pfad(bereich, name), { force: true });
  }
}
