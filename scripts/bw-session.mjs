#!/usr/bin/env node
/**
 * 금고(Vaultwarden) 잠금 해제 세션을 일정 시간(기본 24시간) 보관해서
 * 빌드·배포 때마다 마스터 비밀번호를 다시 묻지 않게 한다.
 *
 * - Windows: 세션 키를 DPAPI(현재 Windows 사용자 전용)로 암호화해서
 *   %LOCALAPPDATA%\zadal\bw-session.json 에 저장 → 다른 계정·다른 PC 에서는 복호화 불가
 * - 그 외 OS: ~/.config/zadal/bw-session.json (권한 600)
 * - 만료되면 bw lock + 파일 삭제 → 다음 실행 때 다시 마스터 비밀번호
 *
 * CLI:
 *   node scripts/bw-session.mjs          세션 키를 stdout 으로 출력 (필요하면 로그인/잠금해제 프롬프트)
 *   node scripts/bw-session.mjs status   남은 시간 표시
 *   node scripts/bw-session.mjs lock     즉시 잠금 + 보관 세션 삭제
 *
 * 보관 시간 변경: ZADAL_VAULT_TTL_HOURS=8 (0 이면 보관 안 함)
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const isWin = process.platform === "win32";
const TTL_HOURS = Number(process.env.ZADAL_VAULT_TTL_HOURS ?? 24);
// duri 금고 서버 (zadal 등 다른 저장소와 세션 캐시를 공유 → 한 번 열면 모두 사용) (이 PC 의 bw 가 다른 서버를 보고 있으면 로그인 전에 자동으로 맞춘다)
const VAULT_URL = (process.env.ZADAL_VAULT_URL || "https://secret.duristudio.co.kr").replace(/\/+$/, "");
const CACHE = isWin
  ? join(process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local"), "zadal", "bw-session.json")
  : join(homedir(), ".config", "zadal", "bw-session.json");

const log = (...a) => console.error(...a); // stdout 은 세션 키 전용

// ── bw 호출 (Windows 는 bw.cmd → shell, 공백 인자 따옴표 처리) ──────────────
const quote = (a) => (/[\s"&|<>^()%!]/.test(a) ? `"${a.replace(/"/g, '""')}"` : a);
export function bw(args, { input, interactive = false, session } = {}) {
  const full = interactive ? args : [...args, "--nointeraction"];
  const r = spawnSync(isWin ? ["bw", ...full.map(quote)].join(" ") : "bw", isWin ? [] : full, {
    shell: isWin,
    input,
    encoding: "utf8",
    stdio: interactive ? ["inherit", "pipe", "inherit"] : ["pipe", "pipe", "pipe"],
    env: { ...process.env, ...(session ? { BW_SESSION: session } : {}) },
  });
  if (r.error) {
    if (r.error.code === "ENOENT") throw new Error("bw CLI 가 없습니다. npm i -g @bitwarden/cli");
    throw r.error;
  }
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || "").trim() || `bw ${args[0]} 실패`);
  return r.stdout;
}

const statusFull = (session) => {
  try { return JSON.parse(bw(["status"], { session })); } catch { return { status: "unknown" }; }
};
const statusOf = (session) => statusFull(session).status;
const norm = (u) => String(u || "").replace(/\/+$/, "");

const LOGIN_HINTS = [
  "확인해 보세요:",
  `  · 금고 웹(${VAULT_URL})에 같은 이메일·마스터 비밀번호로 로그인되는지`,
  "  · 이메일 대소문자/오타, 마스터 비밀번호 (조직 권한과 무관하게 본인 비밀번호)",
  "  · Git Bash 에서 입력 프롬프트가 안 뜨면: winpty bash send.sh  또는 PowerShell 에서  node ../scripts/bw-session.mjs  먼저 실행",
  "  · 계정 꼬임 초기화: bw logout  후 다시 실행",
].join("\n");

// ── 암호화 저장 (Windows DPAPI via PowerShell) ─────────────────────────────
function ps(script, env) {
  const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
    encoding: "utf8", env: { ...process.env, ...env },
  });
  if (r.status !== 0) throw new Error((r.stderr || "").trim() || "PowerShell 실패");
  return r.stdout.trim();
}
const protect = (plain) => isWin
  ? ps("ConvertFrom-SecureString (ConvertTo-SecureString $env:ZV_PLAIN -AsPlainText -Force)", { ZV_PLAIN: plain })
  : Buffer.from(plain).toString("base64");
const unprotect = (enc) => isWin
  ? ps("$s = ConvertTo-SecureString $env:ZV_ENC; [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))", { ZV_ENC: enc })
  : Buffer.from(enc, "base64").toString("utf8");

function saveCache(session) {
  if (!(TTL_HOURS > 0)) return;
  mkdirSync(dirname(CACHE), { recursive: true });
  writeFileSync(CACHE, JSON.stringify({ expiresAt: Date.now() + TTL_HOURS * 3600e3, enc: protect(session) }), "utf8");
  if (!isWin) chmodSync(CACHE, 0o600);
}
function readCache() {
  if (!existsSync(CACHE)) return null;
  try {
    const { expiresAt, enc } = JSON.parse(readFileSync(CACHE, "utf8"));
    if (Date.now() >= expiresAt) { lockNow("보관 시간 만료"); return null; }
    return { session: unprotect(enc), expiresAt };
  } catch {
    rmSync(CACHE, { force: true });
    return null;
  }
}
export function lockNow(reason) {
  rmSync(CACHE, { force: true });
  try { bw(["lock"]); } catch { /* 이미 잠김/미로그인 */ }
  if (reason) log(`🔒 금고 잠금 (${reason})`);
}

/** 유효한 세션 키를 돌려준다. 없으면 로그인/잠금해제 프롬프트 후 보관. */
export function getSession() {
  // 1) 이미 환경변수로 받은 세션
  const envSession = process.env.BW_SESSION;
  if (envSession && statusOf(envSession) === "unlocked") return envSession;

  // 2) 보관된 세션 (24시간)
  const cached = readCache();
  if (cached && statusOf(cached.session) === "unlocked") {
    const h = Math.max(0, (cached.expiresAt - Date.now()) / 3600e3);
    log(`🔓 보관된 금고 세션 사용 (남은 시간 약 ${h.toFixed(1)}시간)`);
    return cached.session;
  }

  // 3) 새로 로그인 / 잠금 해제
  let session;
  const cur = statusFull();
  if (cur.status === "unknown") throw new Error("bw CLI 실행 실패 — npm i -g @bitwarden/cli 로 설치되어 있는지 확인하세요.");
  if (cur.status !== "unauthenticated" && norm(cur.serverUrl) !== VAULT_URL) {
    throw new Error(`bw 가 다른 서버(${cur.serverUrl || "bitwarden.com"})에 ${cur.userEmail || ""} 로 로그인되어 있습니다.\n   bw logout  후 다시 실행하세요.`);
  }
  try {
    if (cur.status === "unauthenticated") {
      if (norm(cur.serverUrl) !== VAULT_URL) {
        bw(["config", "server", VAULT_URL]);
        log(`🔧 bw 서버 주소 설정: ${VAULT_URL}`);
      }
      log("🔑 금고에 로그인되어 있지 않습니다. 이메일과 마스터 비밀번호를 입력하세요.");
      session = bw(["login", "--raw"], { interactive: true }).trim();
    } else {
      log(`🔐 금고가 잠겨 있습니다 (${cur.userEmail}). 마스터 비밀번호를 입력하세요.`);
      session = bw(["unlock", "--raw"], { interactive: true }).trim();
    }
  } catch {
    throw new Error(`금고 로그인/잠금 해제 실패 (위의 bw 메시지 참고)\n${LOGIN_HINTS}`);
  }
  if (!session || statusOf(session) !== "unlocked") throw new Error(`금고 로그인/잠금 해제 실패\n${LOGIN_HINTS}`);
  saveCache(session);
  if (TTL_HOURS > 0) log(`✅ 금고 연결 완료 — ${TTL_HOURS}시간 동안 다시 묻지 않습니다. (즉시 잠금: node scripts/bw-session.mjs lock)`);
  return session;
}

// ── CLI ────────────────────────────────────────────────────────────────────
const samePath = (a, b) => (isWin ? a.toLowerCase() === b.toLowerCase() : a === b);
if (process.argv[1] && samePath(fileURLToPath(import.meta.url), resolve(process.argv[1]))) {
  const sub = process.argv[2];
  try {
    if (sub === "lock") {
      lockNow("수동");
    } else if (sub === "status") {
      const c = readCache();
      if (c && statusOf(c.session) === "unlocked") log(`🔓 열림 — 남은 시간 약 ${((c.expiresAt - Date.now()) / 3600e3).toFixed(1)}시간`);
      else log("🔒 잠김 (보관된 세션 없음)");
    } else {
      process.stdout.write(getSession());
    }
  } catch (e) {
    log(`❌ ${e.message}`);
    process.exit(1);
  }
}
