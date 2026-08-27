import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit";

const DAYS_WINDOW = 14;

export async function POST(req: NextRequest) {
  const limit = await rateLimit(req, "track-visit", 60, 600);
  if (!limit.allowed) return rateLimitResponse();

  let body: { sessionId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 100) : "";
  if (!sessionId) {
    return NextResponse.json({ ok: false, error: "Missing session id." }, { status: 400 });
  }

  try {
    await sql`
      INSERT INTO page_views (session_id)
      VALUES (${sessionId})
      ON CONFLICT (visited_on, session_id) DO NOTHING
    `;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("track visit error", err);
    return NextResponse.json({ ok: false, error: "Could not log visit." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const rows = await sql`
    SELECT visited_on::text AS day, COUNT(*)::int AS count
    FROM page_views
    WHERE visited_on >= CURRENT_DATE - (${DAYS_WINDOW - 1} || ' days')::interval
    GROUP BY visited_on
  `;
  const countsByDay = new Map<string, number>(rows.map((r) => [r.day, r.count]));

  const totalRows = await sql`SELECT COUNT(*)::int AS total FROM page_views`;
  const totalVisits = totalRows[0]?.total ?? 0;

  const visitsByDay = [];
  const now = new Date();
  for (let i = DAYS_WINDOW - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    visitsByDay.push({
      date: key,
      count: countsByDay.get(key) ?? 0,
      label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    });
  }

  return NextResponse.json({ ok: true, visitsByDay, totalVisits });
}
