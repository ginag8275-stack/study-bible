import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Liveness check for OVELU hosting. This intentionally does not disclose
 * environment values, provider credentials, or user data.
 * Readiness of Supabase, AI and billing must be tested separately.
 */
export async function GET() {
  return NextResponse.json(
    { service: "super-saint-study-bible", status: "ok" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
