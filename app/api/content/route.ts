import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";

const VALID_KEYS = new Set(["hero", "faqs", "testimonials"]);

export async function GET() {
  const rows = await sql`SELECT key, value FROM site_content WHERE key = ANY(${Array.from(VALID_KEYS)})`;
  const content: Record<string, unknown> = {};
  for (const row of rows) {
    content[row.key] = row.value;
  }
  return NextResponse.json({ ok: true, content });
}

export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  let body: { key?: unknown; value?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const key = typeof body.key === "string" ? body.key : "";
  if (!VALID_KEYS.has(key)) {
    return NextResponse.json({ ok: false, error: "Unknown content section." }, { status: 400 });
  }
  if (body.value === undefined) {
    return NextResponse.json({ ok: false, error: "Missing value." }, { status: 400 });
  }

  try {
    await sql`
      INSERT INTO site_content (key, value, updated_at)
      VALUES (${key}, ${JSON.stringify(body.value)}::jsonb, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("content update error", err);
    return NextResponse.json({ ok: false, error: "Could not save. Please try again." }, { status: 500 });
  }
}
