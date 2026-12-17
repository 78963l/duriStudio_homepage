import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";

export const SESSION_COOKIE = "duri_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const DEFAULT_ADMIN = { username: "admin", password: "0303" };

const DEFAULT_APPS: Array<Omit<AdminApp, "id">> = [
  {
    name: "Secret",
    description: "두리스튜디오 내부용 비밀 저장소",
    url: "https://secret.duristudio.co.kr/",
    sort_order: 10,
  },
  {
    name: "Zadal",
    description: "자달 공식 사이트",
    url: "https://zadal.co.kr",
    sort_order: 20,
  },
  {
    name: "Zadal Admin",
    description: "자달 운영자 콘솔",
    url: "https://zadal.co.kr/admin",
    sort_order: 30,
  },
  {
    name: "SayRider",
    description: "개발 중인 자체 서비스 (2027 공개 예정)",
    url: "https://sayrider.duristudio.co.kr",
    sort_order: 40,
  },
];

export type AdminUser = { id: number; username: string };
export type AdminApp = {
  id: number;
  name: string;
  description: string | null;
  url: string;
  sort_order: number;
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const computed = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

let schemaPromise: Promise<void> | null = null;

export function ensureAdminSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id SERIAL PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_sessions (
          token TEXT PRIMARY KEY,
          admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_apps (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          url TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      const existing = await pool.query(
        "SELECT 1 FROM admin_users WHERE username = $1",
        [DEFAULT_ADMIN.username]
      );
      if (existing.rowCount === 0) {
        await pool.query(
          "INSERT INTO admin_users (username, password) VALUES ($1, $2)",
          [DEFAULT_ADMIN.username, hashPassword(DEFAULT_ADMIN.password)]
        );
      }
      const appsCount = await pool.query("SELECT 1 FROM admin_apps LIMIT 1");
      if (appsCount.rowCount === 0) {
        for (const app of DEFAULT_APPS) {
          await pool.query(
            "INSERT INTO admin_apps (name, description, url, sort_order) VALUES ($1, $2, $3, $4)",
            [app.name, app.description, app.url, app.sort_order]
          );
        }
      }
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export async function authenticate(
  username: string,
  password: string
): Promise<AdminUser | null> {
  await ensureAdminSchema();
  const r = await pool.query<{ id: number; username: string; password: string }>(
    "SELECT id, username, password FROM admin_users WHERE username = $1",
    [username]
  );
  const row = r.rows[0];
  if (!row) return null;
  if (!verifyPassword(password, row.password)) return null;
  return { id: row.id, username: row.username };
}

export async function createSession(adminId: number): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await pool.query(
    "INSERT INTO admin_sessions (token, admin_id, expires_at) VALUES ($1, $2, $3)",
    [token, adminId, expiresAt]
  );
  return { token, expiresAt };
}

export async function getSessionAdmin(token: string | undefined): Promise<AdminUser | null> {
  if (!token) return null;
  const r = await pool.query<{ id: number; username: string }>(
    `SELECT a.id, a.username
       FROM admin_sessions s
       JOIN admin_users a ON a.id = s.admin_id
      WHERE s.token = $1 AND s.expires_at > now()`,
    [token]
  );
  return r.rows[0] ?? null;
}

export async function deleteSession(token: string): Promise<void> {
  await pool.query("DELETE FROM admin_sessions WHERE token = $1", [token]);
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return getSessionAdmin(token);
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export type AppInput = {
  name: string;
  description: string | null;
  url: string;
  sort_order?: number;
};

export function validateAppInput(raw: unknown): { ok: true; value: AppInput } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const data = (raw ?? {}) as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const url = typeof data.url === "string" ? data.url.trim() : "";
  const sortOrderRaw = data.sort_order;

  if (!name) errors.name = "이름을 입력해 주세요.";
  else if (name.length > 100) errors.name = "이름은 100자 이내로 입력해 주세요.";

  if (description.length > 500) errors.description = "설명은 500자 이내로 입력해 주세요.";

  if (!url) {
    errors.url = "URL을 입력해 주세요.";
  } else {
    try {
      const u = new URL(url);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        errors.url = "http:// 또는 https:// 로 시작해야 해요.";
      }
    } catch {
      errors.url = "올바른 URL 형식이 아니에요.";
    }
    if (url.length > 2000) errors.url = "URL이 너무 길어요.";
  }

  let sortOrder: number | undefined;
  if (sortOrderRaw !== undefined && sortOrderRaw !== null && sortOrderRaw !== "") {
    const n = Number(sortOrderRaw);
    if (!Number.isFinite(n) || !Number.isInteger(n)) {
      errors.sort_order = "정렬값은 정수로 입력해 주세요.";
    } else {
      sortOrder = n;
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      description: description || null,
      url,
      sort_order: sortOrder,
    },
  };
}

export async function listApps(): Promise<AdminApp[]> {
  await ensureAdminSchema();
  const r = await pool.query<AdminApp>(
    "SELECT id, name, description, url, sort_order FROM admin_apps ORDER BY sort_order ASC, id ASC"
  );
  return r.rows;
}

export async function createApp(input: AppInput): Promise<AdminApp> {
  const r = await pool.query<AdminApp>(
    `INSERT INTO admin_apps (name, description, url, sort_order)
     VALUES ($1, $2, $3, COALESCE($4, (SELECT COALESCE(MAX(sort_order), 0) + 10 FROM admin_apps)))
     RETURNING id, name, description, url, sort_order`,
    [input.name, input.description, input.url, input.sort_order ?? null]
  );
  return r.rows[0]!;
}

export async function updateApp(id: number, input: AppInput): Promise<AdminApp | null> {
  const r = await pool.query<AdminApp>(
    `UPDATE admin_apps
        SET name = $1,
            description = $2,
            url = $3,
            sort_order = COALESCE($4, sort_order),
            updated_at = now()
      WHERE id = $5
      RETURNING id, name, description, url, sort_order`,
    [input.name, input.description, input.url, input.sort_order ?? null, id]
  );
  return r.rows[0] ?? null;
}

export async function deleteApp(id: number): Promise<boolean> {
  const r = await pool.query("DELETE FROM admin_apps WHERE id = $1", [id]);
  return (r.rowCount ?? 0) > 0;
}
