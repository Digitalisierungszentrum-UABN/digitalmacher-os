import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generiert/prisma/client';
import { PRUEFSTART } from '../konfiguration';

/**
 * Zugang zur Datenbank. Module nutzen ihn über `PrismaService` aus `@kern/api`
 * und lesen und schreiben nur ihre eigenen Tabellen.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const connectionString = PRUEFSTART
      ? 'postgresql://pruefstart:pruefstart@127.0.0.1:1/pruefstart'
      : process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('Umgebungsvariable DATABASE_URL fehlt. Trage sie in Coolify bei der API ein.');
    }
    super({ adapter: new PrismaPg({ connectionString }) });
  }

  async onModuleInit() {
    if (!PRUEFSTART) await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
