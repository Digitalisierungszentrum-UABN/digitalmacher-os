import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { konfig, PRUEFSTART } from './konfiguration';

async function starten() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: PRUEFSTART ? ['error', 'warn'] : ['log', 'error', 'warn'],
  });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.disable('x-powered-by');
  app.useBodyParser('json', { limit: '1mb' });
  app.enableShutdownHooks();

  if (PRUEFSTART) {
    // npm run pruefen: Alle Bausteine ließen sich zusammenstecken. Ohne Datenbank nicht weiter.
    await app.init();
    await app.close();
    console.log('Prüfstart erfolgreich: Die API lässt sich ohne Datenbank zusammenstecken.');
    return;
  }

  const { port } = konfig();
  await app.listen(port, '0.0.0.0');
  Logger.log(`API läuft auf Port ${port}`, 'Start');
}

starten().catch((fehler) => {
  console.error('Die API konnte nicht starten:', fehler);
  process.exit(1);
});
