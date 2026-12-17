import { NextRequest, NextResponse } from "next/server";
import { authenticate, createSession, SESSION_COOKIE } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) {
      body = await req.json();
    } else {
      const form = await req.formData();
      body = Object.fromEntries(form.entries());
    }
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const data = body as { username?: unknown; password?: unknown };
  const username = typeof data.username === "string" ? data.username.trim().slice(0, 100) : "";
  const password = typeof data.password === "string" ? data.password.slice(0, 200) : "";

  if (!username || !password) {
    return NextResponse.json(
      { ok: false, error: "missing_credentials" },
      { status: 400 }
    );
  }

  const admin = await authenticate(username, password);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "invalid_credentials" },
      { status: 401 }
    );
  }

  const { token, expiresAt } = await createSession(admin.id);
  const res = NextResponse.json({ ok: true, admin: { username: admin.username } });
  res.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return res;
}
