import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { signSession, SESSION_COOKIE } from "@/lib/auth-server";
import { rateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limit = await rateLimit(req, "login", 10, 600);
  if (!limit.allowed) return rateLimitResponse();

  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "Email and password are required." }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const rows = await sql`
      SELECT id, email, name, password_hash, is_admin,
        avatar_url AS "avatarUrl", avatar_preset AS "avatarPreset",
        pronouns, orientation, bio, age, city, interests,
        instagram, twitter, tiktok
      FROM users WHERE email = ${normalizedEmail} LIMIT 1
    `;
    const user = rows[0];

    if (!user || !user.password_hash) {
      return NextResponse.json({ ok: false, error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ ok: false, error: "Invalid email or password." }, { status: 401 });
    }

    const token = await signSession({ userId: user.id, email: user.email });

    const { password_hash: _password_hash, ...safeUser } = user;
    const res = NextResponse.json({ ok: true, user: safeUser });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
