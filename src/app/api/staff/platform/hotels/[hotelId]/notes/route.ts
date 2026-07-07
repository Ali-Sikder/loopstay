import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { CRM_NOTE_TYPES } from "@/lib/crm";

export async function POST(req: Request, { params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const hotel = await prisma.hotel.findUnique({ where: { id: params.hotelId } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  let body: { body?: string; noteType?: string; followUpAt?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const text = body.body?.trim();
  if (!text) return NextResponse.json({ error: "Note body is required." }, { status: 400 });
  const noteType = body.noteType || "GENERAL";
  if (!CRM_NOTE_TYPES.includes(noteType)) return NextResponse.json({ error: "Invalid note type." }, { status: 400 });

  await prisma.hotelCrmNote.create({
    data: {
      hotelId: hotel.id, body: text, noteType,
      followUpAt: body.followUpAt ? new Date(body.followUpAt) : null,
      createdByName: session.name,
    },
  });

  return NextResponse.json({ ok: true });
}
