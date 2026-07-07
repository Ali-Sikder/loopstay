import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { INVOICE_STATUSES, PAYMENT_METHOD_NOTES } from "@/lib/billing";

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: {
    hotelId?: string; invoiceNumber?: string; amount?: string; currency?: string;
    dueAt?: string; status?: string; paymentMethodNote?: string; notes?: string;
  };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const hotelId = body.hotelId?.trim();
  const invoiceNumber = body.invoiceNumber?.trim();
  const amount = Number(body.amount);
  if (!hotelId) return NextResponse.json({ error: "Hotel is required." }, { status: 400 });
  if (!invoiceNumber) return NextResponse.json({ error: "Invoice number is required." }, { status: 400 });
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  const status = body.status || "DRAFT";
  if (!INVOICE_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (body.paymentMethodNote && !PAYMENT_METHOD_NOTES.includes(body.paymentMethodNote)) {
    return NextResponse.json({ error: "Invalid payment method note." }, { status: 400 });
  }

  const existing = await prisma.invoice.findUnique({ where: { invoiceNumber } });
  if (existing) return NextResponse.json({ error: `Invoice ${invoiceNumber} already exists.` }, { status: 400 });

  await prisma.invoice.create({
    data: {
      hotelId, invoiceNumber, amount, currency: body.currency?.trim() || "AUD",
      dueAt: body.dueAt ? new Date(body.dueAt) : null, status,
      paymentMethodNote: body.paymentMethodNote || null, notes: body.notes?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true });
}
