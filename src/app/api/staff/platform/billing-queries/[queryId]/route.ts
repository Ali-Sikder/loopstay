import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_STATUSES, BILLING_QUERY_PRIORITIES } from "@/lib/billing";

export async function POST(req: Request, { params }: { params: { queryId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const query = await prisma.billingQuery.findUnique({ where: { id: params.queryId } });
  if (!query) return NextResponse.json({ error: "Billing query not found." }, { status: 404 });

  let body: { status?: string; priority?: string; followUpAt?: string; internalNotes?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const status = body.status || query.status;
  const priority = body.priority || query.priority;
  if (!BILLING_QUERY_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (!BILLING_QUERY_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });

  await prisma.billingQuery.update({
    where: { id: query.id },
    data: {
      status, priority,
      followUpAt: body.followUpAt ? new Date(body.followUpAt) : null,
      internalNotes: body.internalNotes?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true });
}
