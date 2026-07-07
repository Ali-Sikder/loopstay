import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import { saveUploadedImage, UploadValidationError } from "@/lib/uploads";

const KINDS = ["logo", "cover", "gallery"] as const;
type Kind = (typeof KINDS)[number];

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const kind = form.get("kind");
  if (typeof kind !== "string" || !KINDS.includes(kind as Kind)) {
    return NextResponse.json({ error: "Invalid upload kind." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  let url: string;
  try {
    url = await saveUploadedImage(session.hotelId, file);
  } catch (err) {
    if (err instanceof UploadValidationError) return NextResponse.json({ error: err.message }, { status: 400 });
    return NextResponse.json({ error: "Could not save the file." }, { status: 500 });
  }

  if (kind === "logo") {
    await prisma.hotel.update({ where: { id: session.hotelId }, data: { logoUrl: url } });
  } else if (kind === "cover") {
    await prisma.hotel.update({ where: { id: session.hotelId }, data: { coverImageUrl: url } });
  } else {
    const count = await prisma.hotelGalleryImage.count({ where: { hotelId: session.hotelId } });
    await prisma.hotelGalleryImage.create({ data: { hotelId: session.hotelId, url, sortOrder: count } });
  }

  return NextResponse.json({ ok: true, url });
}
