import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
]);

function clientIp(req: NextRequest): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip");
}

function str(value: FormDataEntryValue | null, max = 2000): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function safeExt(name: string, fallbackMime: string): string {
  const ext = path.extname(name).toLowerCase().replace(/[^a-z0-9.]/g, "");
  if (ext && ext.length <= 10) return ext;
  if (fallbackMime === "image/png") return ".png";
  if (fallbackMime === "image/jpeg") return ".jpg";
  if (fallbackMime === "application/pdf") return ".pdf";
  return "";
}

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  // Honeypot: bots that blindly fill every field will fill these.
  // Real users never see them; if either is non-empty, silently drop.
  const hpWebsite = str(form.get("website"), 500);
  const hpCompanyUrl = str(form.get("company_url"), 500);
  if (hpWebsite || hpCompanyUrl) {
    return NextResponse.json({ ok: true });
  }

  const projectName = str(form.get("project_name"), 200);
  const contactName = str(form.get("contact_name"), 100);
  const company = str(form.get("company"), 200);
  const position = str(form.get("position"), 100);
  const email = str(form.get("email"), 200);
  const phone = str(form.get("phone"), 30);
  const message = str(form.get("message"), 5000);
  const agreedRaw = form.get("agree_privacy");
  const agreed = agreedRaw === "on" || agreedRaw === "true" || agreedRaw === "1";

  const errors: Record<string, string> = {};
  if (!projectName) errors.project_name = "프로젝트명을 입력해 주세요.";
  if (!contactName) errors.contact_name = "담당자 이름을 입력해 주세요.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "올바른 이메일을 입력해 주세요.";
  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone || phoneDigits.length < 9 || phoneDigits.length > 15)
    errors.phone = "올바른 휴대폰번호를 입력해 주세요.";
  if (!message) errors.message = "문의 내용을 입력해 주세요.";
  if (!agreed) errors.agree_privacy = "개인정보 수집·이용에 동의해 주세요.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  let fileRelPath: string | null = null;
  let fileName: string | null = null;
  let fileSize: number | null = null;
  let fileMime: string | null = null;

  const file = form.get("file");
  if (file && typeof file !== "string") {
    const f = file as File;
    if (f.size > 0) {
      if (f.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, errors: { file: "파일은 10MB 이하만 첨부할 수 있어요." } },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME.has(f.type)) {
        return NextResponse.json(
          { ok: false, errors: { file: "허용되지 않는 파일 형식입니다." } },
          { status: 400 }
        );
      }
      const uploadsDir = path.join(process.cwd(), "public", "uploads", "contact");
      await fs.mkdir(uploadsDir, { recursive: true });
      const id = crypto.randomBytes(8).toString("hex");
      const ext = safeExt(f.name || "", f.type);
      const fname = `${Date.now()}-${id}${ext}`;
      const abs = path.join(uploadsDir, fname);
      const buf = Buffer.from(await f.arrayBuffer());
      await fs.writeFile(abs, buf);
      fileRelPath = `/uploads/contact/${fname}`;
      fileName = f.name?.slice(0, 255) || null;
      fileSize = f.size;
      fileMime = f.type || null;
    }
  }

  try {
    await pool.query(
      `INSERT INTO contact_inquiries
         (project_name, contact_name, company, position, phone, email, message,
          file_path, file_name, file_size, file_mime,
          agreed_privacy, ip_address, user_agent, referer)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        projectName,
        contactName,
        company || null,
        position || null,
        phone,
        email,
        message,
        fileRelPath,
        fileName,
        fileSize,
        fileMime,
        agreed,
        clientIp(req),
        req.headers.get("user-agent"),
        req.headers.get("referer"),
      ]
    );
  } catch (err) {
    console.error("[contact] insert failed", err);
    return NextResponse.json({ ok: false, error: "server_error" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
