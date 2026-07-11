import { createHash } from "crypto";
import { prisma } from "./prisma";

const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

export type LoginLimit = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export function loginIdentifier(...parts: Array<string | null | undefined>): string {
  return createHash("sha256")
    .update(parts.map((part) => part?.trim().toLowerCase() || "unknown").join("|"))
    .digest("hex");
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "unknown";
}

export async function checkLoginLimit(scope: string, identifierHash: string): Promise<LoginLimit> {
  const record = await prisma.loginAttempt.findUnique({
    where: { scope_identifierHash: { scope, identifierHash } },
  });
  if (!record?.blockedUntil || record.blockedUntil <= new Date()) return { allowed: true };
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((record.blockedUntil.getTime() - Date.now()) / 1000)),
  };
}

export async function recordLoginFailure(scope: string, identifierHash: string): Promise<void> {
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    const existing = await tx.loginAttempt.findUnique({
      where: { scope_identifierHash: { scope, identifierHash } },
    });
    const outsideWindow = !existing || now.getTime() - existing.firstAttemptAt.getTime() >= WINDOW_MS;
    const attempts = outsideWindow ? 1 : existing.attempts + 1;
    const blockedUntil = attempts >= MAX_FAILURES ? new Date(now.getTime() + BLOCK_MS) : null;

    await tx.loginAttempt.upsert({
      where: { scope_identifierHash: { scope, identifierHash } },
      create: { scope, identifierHash, attempts, firstAttemptAt: now, lastAttemptAt: now, blockedUntil },
      update: {
        attempts,
        firstAttemptAt: outsideWindow ? now : existing.firstAttemptAt,
        lastAttemptAt: now,
        blockedUntil,
      },
    });
  });
}

export async function clearLoginFailures(scope: string, identifierHash: string): Promise<void> {
  await prisma.loginAttempt.delete({
    where: { scope_identifierHash: { scope, identifierHash } },
  }).catch(() => undefined);
}

export function rateLimitedResponse(retryAfterSeconds: number): Response {
  return Response.json(
    { error: "Too many login attempts. Please try again later." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}
