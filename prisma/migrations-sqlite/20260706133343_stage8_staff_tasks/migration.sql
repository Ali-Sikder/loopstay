-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GuestFeedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "stayId" TEXT NOT NULL,
    "guestProfileId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "assignedToStaffId" TEXT,
    "assignedDepartment" TEXT,
    "dueAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GuestFeedback_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestFeedback_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestFeedback_guestProfileId_fkey" FOREIGN KEY ("guestProfileId") REFERENCES "GuestProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestFeedback_assignedToStaffId_fkey" FOREIGN KEY ("assignedToStaffId") REFERENCES "StaffUser" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_GuestFeedback" ("category", "createdAt", "guestProfileId", "hotelId", "id", "rating", "status", "stayId", "updatedAt") SELECT "category", "createdAt", "guestProfileId", "hotelId", "id", "rating", "status", "stayId", "updatedAt" FROM "GuestFeedback";
DROP TABLE "GuestFeedback";
ALTER TABLE "new_GuestFeedback" RENAME TO "GuestFeedback";
CREATE INDEX "GuestFeedback_hotelId_status_idx" ON "GuestFeedback"("hotelId", "status");
CREATE INDEX "GuestFeedback_stayId_idx" ON "GuestFeedback"("stayId");
CREATE INDEX "GuestFeedback_assignedToStaffId_idx" ON "GuestFeedback"("assignedToStaffId");
CREATE TABLE "new_GuestRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "stayId" TEXT NOT NULL,
    "guestProfileId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "assignedToStaffId" TEXT,
    "assignedDepartment" TEXT,
    "dueAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GuestRequest_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestRequest_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestRequest_guestProfileId_fkey" FOREIGN KEY ("guestProfileId") REFERENCES "GuestProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GuestRequest_assignedToStaffId_fkey" FOREIGN KEY ("assignedToStaffId") REFERENCES "StaffUser" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_GuestRequest" ("createdAt", "guestProfileId", "hotelId", "id", "priority", "status", "stayId", "type", "updatedAt") SELECT "createdAt", "guestProfileId", "hotelId", "id", "priority", "status", "stayId", "type", "updatedAt" FROM "GuestRequest";
DROP TABLE "GuestRequest";
ALTER TABLE "new_GuestRequest" RENAME TO "GuestRequest";
CREATE INDEX "GuestRequest_hotelId_status_idx" ON "GuestRequest"("hotelId", "status");
CREATE INDEX "GuestRequest_stayId_idx" ON "GuestRequest"("stayId");
CREATE INDEX "GuestRequest_assignedToStaffId_idx" ON "GuestRequest"("assignedToStaffId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
