import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import { saveUploadedImage, UploadValidationError } from "@/lib/uploads";

export async function POST(req: Request, props: { params: Promise<{ itemId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const item = await prisma.menuItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) return NextResponse.json({ error: "Menu item not found." }, { status: 404 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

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

  await prisma.menuItem.update({ where: { id: item.id }, data: { imageUrl: url } });

  return NextResponse.json({ ok: true, url });
}
