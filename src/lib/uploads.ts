import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { del, put } from "@vercel/blob";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
};

// Signature is checked against real file bytes, not the client-supplied
// Content-Type, so a renamed/spoofed file can't slip through as an image.
const SIGNATURES: { ext: string; bytes: number[] }[] = [
  { ext: "png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { ext: "jpg", bytes: [0xff, 0xd8, 0xff] },
  { ext: "gif", bytes: [0x47, 0x49, 0x46, 0x38] },
  { ext: "webp", bytes: [0x52, 0x49, 0x46, 0x46] }, // "RIFF"; WEBP marker checked separately below
];

function detectImageExtension(buffer: Buffer): string | null {
  for (const sig of SIGNATURES) {
    if (sig.bytes.every((b, i) => buffer[i] === b)) {
      if (sig.ext === "webp") {
        // RIFF????WEBP
        if (buffer.length >= 12 && buffer.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
        continue;
      }
      return sig.ext;
    }
  }
  return null;
}

export class UploadValidationError extends Error {}

export async function saveUploadedImage(hotelId: string, file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError("Image must be 5 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = detectImageExtension(buffer);
  if (!ext) {
    throw new UploadValidationError("File must be a PNG, JPEG, GIF, or WEBP image.");
  }

  const filename = `${randomUUID()}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`hotels/${hotelId}/${filename}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: CONTENT_TYPES[ext],
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("BLOB_READ_WRITE_TOKEN is required for production uploads.");
  }

  const hotelDir = path.join(UPLOAD_ROOT, hotelId);
  await mkdir(hotelDir, { recursive: true });
  await writeFile(path.join(hotelDir, filename), buffer);

  return `/uploads/${hotelId}/${filename}`;
}

export async function deleteUploadedImage(publicPath: string): Promise<void> {
  if (publicPath.startsWith("https://") && process.env.BLOB_READ_WRITE_TOKEN) {
    await del(publicPath, { token: process.env.BLOB_READ_WRITE_TOKEN });
    return;
  }
  if (!publicPath.startsWith("/uploads/")) return;
  const filePath = path.join(process.cwd(), "public", publicPath);
  try {
    await unlink(filePath);
  } catch {
    // best-effort: missing file is fine
  }
}
