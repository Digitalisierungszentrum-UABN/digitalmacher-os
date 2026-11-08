import type { Request } from 'express';
import type { Rolle } from '@kern/vertrag';

export interface AngemeldetePerson {
  id: string;
  email: string;
  name: string | null;
  rolle: Rolle;
}

export interface AngemeldeteAnfrage extends Request {
  person: AngemeldetePerson;
}
