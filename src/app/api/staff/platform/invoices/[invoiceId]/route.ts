import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { INVOICE_STATUSES, PAYMENT_METHOD_NOTES } from "@/lib/billing";

export async function POST(req: Request, { params }: { params: { invoiceId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const invoice = await prisma.invoice.findUnique({ where: { id: params.invoiceId } });
  if (!invoice) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });

  let body: {
    amount?: string; currency?: string; dueAt?: string; paidAt?: string;
    status?: string; paymentMethodNote?: string; notes?: string;
  };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });

  const status = body.status || "DRAFT";
  if (!INVOICE_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (body.paymentMethodNote && !PAYMENT_METHOD_NOTES.includes(body.paymentMethodNote)) {
    return NextResponse.json({ error: "Invalid payment method note." }, { status: 400 });
  }

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      amount, currency: body.currency?.trim() || "AUD",
      dueAt: body.dueAt ? new Date(body.dueAt) : null,
      paidAt: body.paidAt ? new Date(body.paidAt) : status === "PAID" ? new Date() : null,
      status, paymentMethodNote: body.paymentMethodNote || null, notes: body.notes?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true });
}
