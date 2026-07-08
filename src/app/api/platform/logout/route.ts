import { NextResponse } from "next/server";
import { clearPlatformSession } from "@/lib/platform-session";
export async function POST() { clearPlatformSession(); return NextResponse.json({ ok: true }); }
