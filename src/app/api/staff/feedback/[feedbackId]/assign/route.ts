import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { canAssign, DEPARTMENTS, DEPARTMENT_LABEL } from "@/lib/tasks";

export async function POST(req: Request, props: { params: Promise<{ feedbackId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAssign(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { assignedToStaffId?: string | null; assignedDepartment?: string | null; dueAt?: string | null };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const feedback = await prisma.guestFeedback.findFirst({ where: { id: params.feedbackId, hotelId: session.hotelId } });
  if (!feedback) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });

  const assignedToStaffId = body.assignedToStaffId?.trim() || null;
  const assignedDepartment = body.assignedDepartment?.trim() || null;
  const dueAt = body.dueAt?.trim() ? new Date(body.dueAt) : null;

  if (assignedDepartment && !DEPARTMENTS.includes(assignedDepartment)) {
    return NextResponse.json({ error: "Invalid department." }, { status: 400 });
  }
  if (body.dueAt?.trim() && Number.isNaN(dueAt?.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  let assignee = null;
  if (assignedToStaffId) {
    assignee = await prisma.staffUser.findFirst({ where: { id: assignedToStaffId, hotelId: session.hotelId } });
    if (!assignee) return NextResponse.json({ error: "Assignee not found." }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.guestFeedback.update({
      where: { id: feedback.id },
      data: { assignedToStaffId, assignedDepartment, dueAt, updatedAt: new Date() },
    });
    const summary = assignee
      ? `Feedback assigned to ${assignee.name}`
      : assignedDepartment
      ? `Feedback assigned to ${DEPARTMENT_LABEL[assignedDepartment]}`
      : "Feedback assignment cleared";
    await tx.stayActivity.create({
      data: { stayId: feedback.stayId, type: "FEEDBACK_ASSIGNED", message: summary, actor: session.name },
    });
  });

  return NextResponse.json({ ok: true });
}
