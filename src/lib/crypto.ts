import { createHmac, timingSafeEqual, randomBytes } from "crypto";
const SECRET = process.env.SESSION_SECRET || "insecure-dev-secret-change-me";
export function sign(value: string): string {
  const sig = createHmac("sha256", SECRET).update(value).digest("hex");
  return `${value}.${sig}`;
}
export function unsign(signed: string | undefined): string | null {
  if (!signed) return null;
  const idx = signed.lastIndexOf(".");
  if (idx === -1) return null;
  const value = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = createHmac("sha256", SECRET).update(value).digest("hex");
  try {
    const a = Buffer.from(sig, "hex"), b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return null;
    return timingSafeEqual(a, b) ? value : null;
  } catch { return null; }
}
export function randomToken(bytes = 32): string { return randomBytes(bytes).toString("hex"); }
