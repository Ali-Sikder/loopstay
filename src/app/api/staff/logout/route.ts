import { NextResponse } from "next/server";
import { clearStaffSession } from "@/lib/staff-session";
export async function POST() { clearStaffSession(); return NextResponse.json({ ok: true }); }
