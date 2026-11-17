# API der Plattform. In Coolify: Build Pack „Dockerfile“, Dockerfile-Pfad deploy/api.Dockerfile,
# Basisverzeichnis „/“. Keine öffentliche Domain: Nur der Web-Dienst spricht mit der API.
# Anleitung: docs/coolify.md

FROM node:24.14.1-alpine3.23 AS bau
WORKDIR /app
COPY . .
RUN npm ci && npm run build:api && npm prune --omit=dev

FROM node:24.14.1-alpine3.23
ENV NODE_ENV=production \
    PORT=3001 \
    DATEIEN_PFAD=/data/dateien
WORKDIR /app
COPY --from=bau --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=bau --chown=node:node /app/node_modules ./node_modules
COPY --from=bau --chown=node:node /app/kern/vertrag ./kern/vertrag
COPY --from=bau --chown=node:node /app/kern/api/package.json /app/kern/api/prisma.config.ts ./kern/api/
COPY --from=bau --chown=node:node /app/kern/api/prisma ./kern/api/prisma
COPY --from=bau --chown=node:node /app/kern/api/dist ./kern/api/dist
# Startwerte (gestaltung/plattform.json, gestaltung/logo-*): nur beim allerersten Start gelesen.
COPY --from=bau --chown=node:node /app/gestaltung ./gestaltung
# Hochgeladene Dateien: in Coolify ein dauerhaftes Volume auf /data/dateien legen.
RUN mkdir -p /data/dateien && chown node:node /data/dateien
USER node
WORKDIR /app/kern/api
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3001/api/health || exit 1
# Erst Migrationen, dann Start. exec, damit Node die Signale zum Beenden direkt bekommt.
CMD ["sh", "-c", "/app/node_modules/.bin/prisma migrate deploy && exec node dist/kern/api/src/main.js"]
