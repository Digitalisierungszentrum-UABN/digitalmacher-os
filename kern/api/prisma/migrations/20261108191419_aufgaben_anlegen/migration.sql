-- CreateTable
CREATE TABLE "modul_aufgaben_aufgabe" (
    "id" TEXT NOT NULL,
    "titel" TEXT NOT NULL,
    "beschreibung" TEXT,
    "zustaendigId" TEXT,
    "faelligAm" DATE,
    "erledigtAm" TIMESTAMP(3),
    "erstelltVon" TEXT NOT NULL,
    "erstelltAm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "geaendertAm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "modul_aufgaben_aufgabe_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "modul_aufgaben_aufgabe_erledigtAm_idx" ON "modul_aufgaben_aufgabe"("erledigtAm");
