import { Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { jwtVerify, SignJWT } from 'jose';
import { konfig } from '../konfiguration';

export const SITZUNG_COOKIE = 'sitzung';
const DAUER_TAGE = 30;

interface SitzungsDaten {
  nutzerId: string;
  version: number;
}

/**
 * Sitzung als signiertes Token in einem HttpOnly-Cookie. Gesetzt und gelesen nur von der API;
 * das Frontend sieht das Token nie.
 */
@Injectable()
export class SitzungService {
  private schluessel() {
    return new TextEncoder().encode(konfig().sitzungGeheimnis);
  }

  async setzen(antwort: Response, daten: SitzungsDaten) {
    const token = await new SignJWT({ v: daten.version })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(daten.nutzerId)
      .setIssuedAt()
      .setExpirationTime(`${DAUER_TAGE}d`)
      .sign(this.schluessel());
    antwort.cookie(SITZUNG_COOKIE, token, {
      httpOnly: true,
      secure: konfig().plattformAdresse.startsWith('https://'),
      sameSite: 'lax',
      path: '/',
      maxAge: DAUER_TAGE * 24 * 60 * 60 * 1000,
    });
  }

  beenden(antwort: Response) {
    antwort.clearCookie(SITZUNG_COOKIE, { path: '/' });
  }

  async lesen(anfrage: Request): Promise<SitzungsDaten | null> {
    const token = anfrage.cookies?.[SITZUNG_COOKIE];
    if (typeof token !== 'string' || !token) return null;
    try {
      const { payload } = await jwtVerify(token, this.schluessel(), { algorithms: ['HS256'] });
      if (typeof payload.sub !== 'string' || typeof payload.v !== 'number') return null;
      return { nutzerId: payload.sub, version: payload.v };
    } catch {
      return null;
    }
  }
}
