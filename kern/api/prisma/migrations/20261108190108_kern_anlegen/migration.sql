-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Rolle" AS ENUM ('team', 'leitung', 'admin');

-- CreateTable
CREATE TABLE "nutzer" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "rolle" "Rolle" NOT NULL DEFAULT 'team',
    "aktiv" BOOLEAN NOT NULL DEFAULT true,
    "sitzungVersion" INTEGER NOT NULL DEFAULT 0,
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "letzteAnmeldung" TIMESTAMP(3),

    CONSTRAINT "nutzer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anmelde_token" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "fehlversuche" INTEGER NOT NULL DEFAULT 0,
    "ablauf" TIMESTAMP(3) NOT NULL,
    "eingeloestAm" TIMESTAMP(3),
    "ip" TEXT,
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anmelde_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modul_freigabe" (
    "nutzerId" TEXT NOT NULL,
    "modulId" TEXT NOT NULL,
    "erlaubt" BOOLEAN NOT NULL,

    CONSTRAINT "modul_freigabe_pkey" PRIMARY KEY ("nutzerId","modulId")
);

-- CreateTable
CREATE TABLE "einstellung" (
    "schluessel" TEXT NOT NULL,
    "wert" JSONB NOT NULL,
    "geaendertAm" TIMESTAMP(3) NOT NULL,
    "geaendertVon" TEXT,

    CONSTRAINT "einstellung_pkey" PRIMARY KEY ("schluessel")
);

-- CreateTable
CREATE TABLE "profil_vorschlag" (
    "id" TEXT NOT NULL,
    "modulId" TEXT NOT NULL,
    "feld" TEXT NOT NULL,
    "wert" JSONB NOT NULL,
    "begruendung" TEXT,
    "status" TEXT NOT NULL DEFAULT 'offen',
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "profil_vorschlag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_protokoll" (
    "id" TEXT NOT NULL,
    "nutzerId" TEXT,
    "aktion" TEXT NOT NULL,
    "details" JSONB,
    "zeitpunkt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_protokoll_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nutzer_email_key" ON "nutzer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "anmelde_token_tokenHash_key" ON "anmelde_token"("tokenHash");

-- CreateIndex
CREATE INDEX "anmelde_token_email_erstelltAm_idx" ON "anmelde_token"("email", "erstelltAm");

-- CreateIndex
CREATE INDEX "admin_protokoll_zeitpunkt_idx" ON "admin_protokoll"("zeitpunkt");

-- AddForeignKey
ALTER TABLE "modul_freigabe" ADD CONSTRAINT "modul_freigabe_nutzerId_fkey" FOREIGN KEY ("nutzerId") REFERENCES "nutzer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
