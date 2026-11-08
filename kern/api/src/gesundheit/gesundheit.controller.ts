import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../datenbank/prisma.service';

/** Healthcheck für Coolify und für die Prüfung von außen: GET /api/health */
@Controller('health')
export class GesundheitController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async pruefen() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({ status: 'fehler', datenbank: 'nicht erreichbar' });
    }
    return { status: 'ok' };
  }
}
