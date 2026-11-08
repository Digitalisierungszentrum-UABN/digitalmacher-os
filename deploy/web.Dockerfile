# Web-Dienst der Plattform. In Coolify: Build Pack „Dockerfile“, Dockerfile-Pfad deploy/web.Dockerfile,
# Basisverzeichnis „/“, Domain der Plattform (z. B. https://plattform.firma.de), Port 3000.
# Anleitung: docs/coolify.md

FROM node:24.14.1-alpine3.23 AS bau
WORKDIR /app
COPY . .
RUN npm ci && npm run build:web

FROM node:24.14.1-alpine3.23
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app
# Der Web-Dienst braucht keine Pakete, nur Node.
COPY --from=bau --chown=node:node /app/kern/web/server.mjs ./server.mjs
COPY --from=bau --chown=node:node /app/kern/web/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/gesund || exit 1
CMD ["node", "server.mjs"]
