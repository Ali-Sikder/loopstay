-- CreateTable
CREATE TABLE "MenuItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "description" TEXT,
    "price" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'AUD',
    "available" BOOLEAN NOT NULL DEFAULT true,
    "complimentary" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "department" TEXT NOT NULL DEFAULT 'OTHER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MenuItem_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GuestOrder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "stayId" TEXT NOT NULL,
    "guestProfileId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "paymentMethod" TEXT NOT NULL DEFAULT 'CHARGE_TO_ROOM',
    "instructions" TEXT,
    "totalAmount" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'AUD',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GuestOrder_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestOrder_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestOrder_guestProfileId_fkey" FOREIGN KEY ("guestProfileId") REFERENCES "GuestProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GuestOrderLine" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "menuItemId" TEXT,
    "itemName" TEXT NOT NULL,
    "department" TEXT NOT NULL DEFAULT 'OTHER',
    "unitPrice" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'AUD',
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "lineTotal" REAL NOT NULL,
    CONSTRAINT "GuestOrderLine_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "GuestOrder" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestOrderLine_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "MenuItem" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GuestOrderMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "internal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GuestOrderMessage_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "GuestOrder" ("id") ON DELETE CASCADE ON UPDATE CASCADE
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
    "featureGuestOrderingEnabled" BOOLEAN NOT NULL DEFAULT true,
    "onboardingHotelCreated" BOOLEAN NOT NULL DEFAULT false,
    "onboardingRoomsAdded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingStaffAdded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingBrandingUploaded" BOOLEAN NOT NULL DEFAULT false,
    "onboardingGuideCompleted" BOOLEAN NOT NULL DEFAULT false,
    "onboardingQrReady" BOOLEAN NOT NULL DEFAULT false,
    "onboardingManagerTrained" BOOLEAN NOT NULL DEFAULT false,
    "onboardingGoLive" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_Hotel" ("accountHealth", "address", "brandColor", "breakfastInfo", "checkoutInfo", "churnReason", "contactEmail", "contactName", "contactPhone", "contractSigned", "coverImageUrl", "createdAt", "declaredRoomCount", "emergencyInfo", "featureBrandingEnabled", "featureFeedbackEnabled", "featureGuestRequestsEnabled", "featureGuideEnabled", "featureStaffTasksEnabled", "featureSupportTicketsEnabled", "goLiveAt", "hotelType", "id", "internalNotes", "lastContactedAt", "leadSource", "logoUrl", "name", "nextFollowUpAt", "onboardingBrandingUploaded", "onboardingGoLive", "onboardingGuideCompleted", "onboardingHotelCreated", "onboardingManagerTrained", "onboardingQrReady", "onboardingRoomsAdded", "onboardingStaffAdded", "parkingInfo", "salesStatus", "secondaryColor", "slug", "status", "website", "wifiInfo") SELECT "accountHealth", "address", "brandColor", "breakfastInfo", "checkoutInfo", "churnReason", "contactEmail", "contactName", "contactPhone", "contractSigned", "coverImageUrl", "createdAt", "declaredRoomCount", "emergencyInfo", "featureBrandingEnabled", "featureFeedbackEnabled", "featureGuestRequestsEnabled", "featureGuideEnabled", "featureStaffTasksEnabled", "featureSupportTicketsEnabled", "goLiveAt", "hotelType", "id", "internalNotes", "lastContactedAt", "leadSource", "logoUrl", "name", "nextFollowUpAt", "onboardingBrandingUploaded", "onboardingGoLive", "onboardingGuideCompleted", "onboardingHotelCreated", "onboardingManagerTrained", "onboardingQrReady", "onboardingRoomsAdded", "onboardingStaffAdded", "parkingInfo", "salesStatus", "secondaryColor", "slug", "status", "website", "wifiInfo" FROM "Hotel";
DROP TABLE "Hotel";
ALTER TABLE "new_Hotel" RENAME TO "Hotel";
CREATE UNIQUE INDEX "Hotel_slug_key" ON "Hotel"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "MenuItem_hotelId_category_idx" ON "MenuItem"("hotelId", "category");

-- CreateIndex
CREATE INDEX "MenuItem_hotelId_available_idx" ON "MenuItem"("hotelId", "available");

-- CreateIndex
CREATE INDEX "GuestOrder_hotelId_status_idx" ON "GuestOrder"("hotelId", "status");

-- CreateIndex
CREATE INDEX "GuestOrder_stayId_idx" ON "GuestOrder"("stayId");

-- CreateIndex
CREATE INDEX "GuestOrderLine_orderId_idx" ON "GuestOrderLine"("orderId");

-- CreateIndex
CREATE INDEX "GuestOrderMessage_orderId_createdAt_idx" ON "GuestOrderMessage"("orderId", "createdAt");
