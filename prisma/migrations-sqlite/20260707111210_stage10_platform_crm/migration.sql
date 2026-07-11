-- CreateTable
CREATE TABLE "HotelCrmNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "noteType" TEXT NOT NULL DEFAULT 'GENERAL',
    "followUpAt" DATETIME,
    "createdByName" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HotelCrmNote_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Hotel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brandColor" TEXT NOT NULL DEFAULT '#0f766e',
    "secondaryColor" TEXT,
    "logoUrl" TEXT,
    "coverImageUrl" TEXT,
    "wifiInfo" TEXT,
    "parkingInfo" TEXT,
    "breakfastInfo" TEXT,
    "checkoutInfo" TEXT,
    "emergencyInfo" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT,
    "accountHealth" TEXT,
    "hotelType" TEXT,
    "address" TEXT,
    "website" TEXT,
    "contactName" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "declaredRoomCount" INTEGER,
    "leadSource" TEXT,
    "salesStatus" TEXT,
    "contractSigned" BOOLEAN,
    "lastContactedAt" DATETIME,
    "nextFollowUpAt" DATETIME,
    "goLiveAt" DATETIME,
    "churnReason" TEXT,
    "internalNotes" TEXT,
    "featureGuestRequestsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "featureFeedbackEnabled" BOOLEAN NOT NULL DEFAULT true,
    "featureGuideEnabled" BOOLEAN NOT NULL DEFAULT true,
    "featureBrandingEnabled" BOOLEAN NOT NULL DEFAULT true,
    "featureStaffTasksEnabled" BOOLEAN NOT NULL DEFAULT true,
    "featureSupportTicketsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "onboardingHotelCreated" BOOLEAN NOT NULL DEFAULT false,
    "onboardingRoomsAdded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingStaffAdded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingBrandingUploaded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingGuideCompleted" BOOLEAN NOT NULL DEFAULT false,
    "onboardingQrReady" BOOLEAN NOT NULL DEFAULT false,
    "onboardingManagerTrained" BOOLEAN NOT NULL DEFAULT false,
    "onboardingGoLive" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_Hotel" ("brandColor", "breakfastInfo", "checkoutInfo", "coverImageUrl", "createdAt", "emergencyInfo", "id", "logoUrl", "name", "parkingInfo", "secondaryColor", "slug", "wifiInfo") SELECT "brandColor", "breakfastInfo", "checkoutInfo", "coverImageUrl", "createdAt", "emergencyInfo", "id", "logoUrl", "name", "parkingInfo", "secondaryColor", "slug", "wifiInfo" FROM "Hotel";
DROP TABLE "Hotel";
ALTER TABLE "new_Hotel" RENAME TO "Hotel";
CREATE UNIQUE INDEX "Hotel_slug_key" ON "Hotel"("slug");
CREATE TABLE "new_StaffUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StaffUser_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_StaffUser" ("createdAt", "email", "hotelId", "id", "name", "passwordHash", "role") SELECT "createdAt", "email", "hotelId", "id", "name", "passwordHash", "role" FROM "StaffUser";
DROP TABLE "StaffUser";
ALTER TABLE "new_StaffUser" RENAME TO "StaffUser";
CREATE UNIQUE INDEX "StaffUser_email_key" ON "StaffUser"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "HotelCrmNote_hotelId_createdAt_idx" ON "HotelCrmNote"("hotelId", "createdAt");
