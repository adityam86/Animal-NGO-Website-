-- AlterTable
ALTER TABLE "Story" ADD COLUMN "beforeImage" TEXT,
ADD COLUMN "afterImage" TEXT;

-- AlterTable
ALTER TABLE "Donation" ADD COLUMN "tributeTo" TEXT,
ADD COLUMN "tributeMessage" TEXT;

-- CreateTable
CREATE TABLE "LostFoundReport" (
    "id" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "petName" TEXT,
    "species" TEXT NOT NULL,
    "breedColor" TEXT NOT NULL,
    "landmark" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "photoUrl" TEXT,
    "contactName" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LostFoundReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FosterApplication" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "cityArea" TEXT NOT NULL,
    "housingType" TEXT NOT NULL,
    "hasExistingPets" BOOLEAN NOT NULL DEFAULT false,
    "preferredSpecies" TEXT NOT NULL,
    "maxDurationDays" INTEGER NOT NULL DEFAULT 14,
    "experience" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FosterApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LostFoundReport_status_idx" ON "LostFoundReport"("status");

-- CreateIndex
CREATE INDEX "LostFoundReport_reportType_idx" ON "LostFoundReport"("reportType");

-- CreateIndex
CREATE INDEX "LostFoundReport_createdAt_idx" ON "LostFoundReport"("createdAt");

-- CreateIndex
CREATE INDEX "FosterApplication_status_idx" ON "FosterApplication"("status");

-- CreateIndex
CREATE INDEX "FosterApplication_createdAt_idx" ON "FosterApplication"("createdAt");
