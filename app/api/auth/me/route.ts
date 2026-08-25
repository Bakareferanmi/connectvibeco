import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth-server";

const PROFILE_COLUMNS = `
  id, email, name, is_admin,
  avatar_url AS "avatarUrl", avatar_preset AS "avatarPreset",
  pronouns, orientation, bio, age, city, interests,
  instagram, twitter, tiktok
`;

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ ok: true, user: null });

  const session = await verifySession(token);
  if (!session) return NextResponse.json({ ok: true, user: null });

  const rows = await sql`SELECT ${sql.unsafe(PROFILE_COLUMNS)} FROM users WHERE id = ${session.userId} LIMIT 1`;
  const user = rows[0] ?? null;
  return NextResponse.json({ ok: true, user });
}

export async function PATCH(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const session = await verifySession(token);
  if (!session) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : null;
  if (!name) {
    return NextResponse.json({ ok: false, error: "Name can't be empty." }, { status: 400 });
  }

  const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl : null;
  const avatarPreset = typeof body.avatarPreset === "string" ? body.avatarPreset : null;
  const pronouns = typeof body.pronouns === "string" ? body.pronouns : null;
  const orientation = typeof body.orientation === "string" ? body.orientation : null;
  const bio = typeof body.bio === "string" ? body.bio.slice(0, 160) : null;
  const age = typeof body.age === "number" && Number.isFinite(body.age) ? Math.round(body.age) : null;
  const city = typeof body.city === "string" ? body.city : null;
  const interests = Array.isArray(body.interests) ? body.interests.map(String) : null;
  const instagram = typeof body.instagram === "string" ? body.instagram : null;
  const twitter = typeof body.twitter === "string" ? body.twitter : null;
  const tiktok = typeof body.tiktok === "string" ? body.tiktok : null;

  try {
    const rows = await sql`
      UPDATE users SET
        name = ${name},
        avatar_url = ${avatarUrl},
        avatar_preset = ${avatarPreset},
        pronouns = ${pronouns},
        orientation = ${orientation},
        bio = ${bio},
        age = ${age},
        city = ${city},
        interests = ${interests},
        instagram = ${instagram},
        twitter = ${twitter},
        tiktok = ${tiktok}
      WHERE id = ${session.userId}
      RETURNING ${sql.unsafe(PROFILE_COLUMNS)}
    `;
    const user = rows[0] ?? null;
    if (!user) {
      return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, user });
  } catch (err) {
    console.error("profile update error", err);
    return NextResponse.json({ ok: false, error: "Could not save profile. Please try again." }, { status: 500 });
  }
}
