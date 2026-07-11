import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import { deleteUploadedImage } from "@/lib/uploads";

export async function DELETE(_req: Request, props: { params: Promise<{ imageId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const image = await prisma.hotelGalleryImage.findFirst({ where: { id: params.imageId, hotelId: session.hotelId } });
  if (!image) return NextResponse.json({ error: "Image not found." }, { status: 404 });

  await prisma.hotelGalleryImage.delete({ where: { id: image.id } });
  await deleteUploadedImage(image.url);

  return NextResponse.json({ ok: true });
}
