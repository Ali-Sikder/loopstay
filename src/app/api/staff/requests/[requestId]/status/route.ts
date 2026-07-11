import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewRequests, canActOnRequest } from "@/lib/staff-session";
import { REQUEST_STATUSES, REQUEST_PRIORITIES, STATUS_LABEL } from "@/lib/requests";
type RequestStatus = string;
type RequestPriority = string;

export async function POST(req: Request, props: { params: Promise<{ requestId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewRequests(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { status?: string; priority?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const status = body.status as RequestStatus | undefined;
  const priority = body.priority as RequestPriority | undefined;
  if (status && !REQUEST_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (priority && !REQUEST_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });

  const request = await prisma.guestRequest.findFirst({ where: { id: params.requestId, hotelId: session.hotelId } });
  if (!request) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  if (!canActOnRequest(session.role, request.type)) return NextResponse.json({ error: "Not permitted for this request type." }, { status: 403 });

  const statusChanged = status && status !== request.status;

  await prisma.$transaction(async (tx) => {
    await tx.guestRequest.update({
      where: { id: request.id },
      data: {
        status: status ?? request.status,
        priority: priority ?? request.priority,
        updatedAt: new Date(),
      },
    });
    if (statusChanged) {
      const completed = status === "COMPLETED";
      await tx.stayActivity.create({
        data: {
          stayId: request.stayId,
          type: completed ? "REQUEST_COMPLETED" : "REQUEST_STATUS",
          message: completed ? "Request marked completed" : `Request status set to ${STATUS_LABEL[status!]}`,
          actor: session.name,
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
