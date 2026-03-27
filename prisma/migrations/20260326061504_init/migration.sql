-- CreateTable
CREATE TABLE "ChurchProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "churchName" TEXT NOT NULL,
    "denomination" TEXT NOT NULL,
    "pastorName" TEXT NOT NULL,
    "churchSize" TEXT NOT NULL,
    "memberCount" INTEGER,
    "departments" TEXT NOT NULL DEFAULT '[]',
    "worshipServices" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AnnualPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "vision" TEXT NOT NULL DEFAULT '',
    "themeVerse" TEXT NOT NULL DEFAULT '',
    "themeVerseRef" TEXT NOT NULL DEFAULT '',
    "goals" TEXT NOT NULL DEFAULT '[]',
    "quarterlyThemes" TEXT NOT NULL DEFAULT '[]',
    "monthlyPlans" TEXT NOT NULL DEFAULT '[]',
    "departmentPlans" TEXT NOT NULL DEFAULT '[]',
    "specialEvents" TEXT NOT NULL DEFAULT '[]',
    "liturgicalEvents" TEXT NOT NULL DEFAULT '[]',
    "bibleVerseMapping" TEXT NOT NULL DEFAULT '[]',
    "previousYearDiagnosis" TEXT NOT NULL DEFAULT '{}',
    "budgetPlan" TEXT NOT NULL DEFAULT '[]',
    "staffPlan" TEXT NOT NULL DEFAULT '[]',
    "uploadedFiles" TEXT NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AnnualPlan_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "ChurchProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SermonPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "annualPlanId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SermonPlan_annualPlanId_fkey" FOREIGN KEY ("annualPlanId") REFERENCES "AnnualPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sermon" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sermonPlanId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "worshipType" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "bibleReference" TEXT NOT NULL DEFAULT '',
    "bibleBook" TEXT NOT NULL DEFAULT '',
    "bibleChapter" INTEGER NOT NULL DEFAULT 0,
    "bibleVerseStart" INTEGER NOT NULL DEFAULT 0,
    "bibleVerseEnd" INTEGER,
    "keyMessage" TEXT NOT NULL DEFAULT '',
    "liturgicalSeason" TEXT,
    "quarterlyTheme" TEXT,
    "monthlyTheme" TEXT,
    "seriesName" TEXT,
    "isEdited" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Sermon_sermonPlanId_fkey" FOREIGN KEY ("sermonPlanId") REFERENCES "SermonPlan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "AnnualPlan_profileId_year_key" ON "AnnualPlan"("profileId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "SermonPlan_annualPlanId_key" ON "SermonPlan"("annualPlanId");

-- CreateIndex
CREATE INDEX "Sermon_sermonPlanId_worshipType_idx" ON "Sermon"("sermonPlanId", "worshipType");

-- CreateIndex
CREATE INDEX "Sermon_sermonPlanId_date_idx" ON "Sermon"("sermonPlanId", "date");
