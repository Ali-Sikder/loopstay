-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN "secondaryColor" TEXT;

-- CreateTable
CREATE TABLE "HotelGalleryImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotelId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HotelGalleryImage_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "HotelGalleryImage_hotelId_sortOrder_idx" ON "HotelGalleryImage"("hotelId", "sortOrder");
