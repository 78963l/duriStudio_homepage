#!/usr/bin/env node
/**
 * duriStudio_homepage env ↔ Vaultwarden(secret.duristudio.co.kr) 동기화
 *
 * 금고 duri 조직 > "duri홈페이지" 컬렉션의 보안 메모 "duriStudio_homepage / .env.<mode>" 를 진실의 원천으로 두고
 * 로컬 .env 파일과 주고받는다. 값은 화면에 출력하지 않고 키 이름만 보여준다.
 *
 * 사용법 (저장소 루트에서):
 *   node scripts/env.mjs diff  [development|production]          금고 vs 로컬 키 비교
 *   node scripts/env.mjs pull  [development|production]          금고 → 로컬 파일
 *   node scripts/env.mjs push  <development|production> [--yes]  로컬 → 금고
 *
 * 로그인/잠금 상태면 실행 중 물어보고, 잠금 해제 세션은 24시간 보관한다 (scripts/bw-session.mjs).
 */
import { bw as bwRaw, getSession } from "./bw-session.mjs";
import { existsSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = "homepage";
const MODES = ["development", "production"];
const itemName = (_app, mode) => `duriStudio_homepage / .env.${mode}`;
// 금고 위치: duri 조직의 "duri홈페이지" 컬렉션 (이 안에서만 찾고, 새 항목도 여기에 만든다)
const VAULT_ORG = process.env.DURI_VAULT_ORG || "duri";
const VAULT_COLLECTION = process.env.DURI_VAULT_COLLECTION || "duri홈페이지";
const localPath = (_app, mode) => join(ROOT, `.env.${mode}`);

const argv = process.argv.slice(2);
const [cmd, modeArg] = argv.filter((a) => !a.startsWith("--"));
const yes = argv.includes("--yes");
// --strict: 금고 항목이 없거나 내려받지 못하면 실패(exit 1) — 빌드·배포 전 필수 체크용
const strict = process.argv.includes("--strict");

function usage(msg) {
  if (msg) console.error(`❌ ${msg}\n`);
  console.error("사용법: node scripts/env.mjs <diff|pull|push> [development|production] [--yes] [--strict]");
  process.exit(1);
}
if (!["diff", "pull", "push"].includes(cmd)) usage();
if (modeArg && !MODES.includes(modeArg)) usage(`mode 는 ${MODES.join("|")} 중 하나`);
if (cmd === "push" && !modeArg) usage("push 는 mode 를 지정해야 합니다");

const targets = (modeArg ? [modeArg] : MODES).map((m) => [APP, m]);

// ── bw 호출 (세션은 scripts/bw-session.mjs 가 24시간 보관) ─────────────────
let session = "";
const bw = (args, opts = {}) => bwRaw(args, { ...opts, session });

function die(msg) {
  console.error(`❌ ${msg}`);
  process.exit(1);
}

function ensureUnlocked() {
  try {
    session = getSession();
  } catch (e) {
    die(e.message);
  }
  bw(["sync"]);
}

let scope = null; // { orgId, collectionId }
function resolveScope() {
  const orgs = JSON.parse(bw(["list", "organizations"]));
  const org = orgs.find((o) => o.name === VAULT_ORG);
  if (!org) die(`금고에서 조직 "${VAULT_ORG}" 을 찾을 수 없습니다. (보이는 조직: ${orgs.map((o) => o.name).join(", ") || "없음"})`);
  const cols = JSON.parse(bw(["list", "org-collections", "--organizationid", org.id]));
  const col = cols.find((c) => c.name === VAULT_COLLECTION);
  if (!col) die(`조직 "${VAULT_ORG}" 에서 컬렉션 "${VAULT_COLLECTION}" 을 찾을 수 없습니다. (보이는 컬렉션: ${cols.map((c) => c.name).join(", ") || "없음"})`);
  scope = { orgId: org.id, collectionId: col.id };
}

function findItem(name) {
  const list = JSON.parse(bw(["list", "items", "--collectionid", scope.collectionId, "--search", name]));
  const hits = list.filter((i) => i.name === name && i.type === 2);
  if (hits.length > 1) throw new Error(`금고에 "${name}" 항목이 ${hits.length}개 있습니다. 하나만 남겨주세요.`);
  return hits[0] ?? null;
}

// ── env 비교 (키 이름만) ───────────────────────────────────────────────────
const norm = (s) => s.replace(/\r\n/g, "\n").trimEnd() + "\n";
function parse(text) {
  const m = new Map();
  for (const line of text.split(/\r?\n/)) {
    const x = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/);
    if (x) m.set(x[1], x[2].trim());
  }
  return m;
}
function keyDiff(fromText, toText) {
  const a = parse(fromText), b = parse(toText);
  return {
    added: [...b.keys()].filter((k) => !a.has(k)),
    removed: [...a.keys()].filter((k) => !b.has(k)),
    changed: [...b.keys()].filter((k) => a.has(k) && a.get(k) !== b.get(k)),
  };
}
function printDiff(d, label) {
  const parts = [];
  if (d.added.length) parts.push(`  + ${label.add}: ${d.added.join(", ")}`);
  if (d.removed.length) parts.push(`  - ${label.rem}: ${d.removed.join(", ")}`);
  if (d.changed.length) parts.push(`  ~ 값 다름: ${d.changed.join(", ")}`);
  console.log(parts.length ? parts.join("\n") : "  ✓ 키/값 동일");
  return parts.length > 0;
}

// ── 실행 ───────────────────────────────────────────────────────────────────
try {
  ensureUnlocked();
  resolveScope();
  for (const [app, mode] of targets) {
    const name = itemName(app, mode);
    const file = localPath(app, mode);
    const item = findItem(name);
    const vault = item?.notes ? norm(item.notes) : null;
    const local = existsSync(file) ? norm(readFileSync(file, "utf8")) : null;
    console.log(`\n▶ .env.${mode}`);

    if (cmd === "diff") {
      if (!vault) { console.log("  ⚠ 금고에 항목 없음"); continue; }
      if (!local) { console.log("  ⚠ 로컬 파일 없음 (pull 로 생성 가능)"); continue; }
      printDiff(keyDiff(local, vault), { add: "금고에만 있음", rem: "로컬에만 있음" });
    }

    if (cmd === "pull") {
      if (!vault) {
        if (strict) throw new Error(`금고에 "${name}" 항목이 없습니다. 빌드/배포를 중단합니다.`);
        console.log(`  ⚠ 금고에 "${name}" 없음 — 건너뜀`);
        continue;
      }
      if (local === vault) { console.log("  ✓ 이미 최신"); continue; }
      if (local) {
        printDiff(keyDiff(local, vault), { add: "추가", rem: "삭제" });
        copyFileSync(file, `${file}.bak`);
      }
      writeFileSync(file, vault, "utf8");
      console.log(`  ✅ 금고 → 로컬 저장${local ? " (이전 파일: .bak)" : ""}`);
    }

    if (cmd === "push") {
      if (!local) usage(`로컬 파일이 없습니다: ${file}`);
      if (vault === local) { console.log("  ✓ 금고와 동일 — 변경 없음"); continue; }
      if (vault) printDiff(keyDiff(vault, local), { add: "금고에 추가", rem: "금고에서 삭제" });
      if (!yes) { console.log("  ⏸ 확인 후 --yes 를 붙여 다시 실행하면 금고에 반영됩니다."); continue; }
      if (item) {
        const full = JSON.parse(bw(["get", "item", item.id]));
        full.notes = local.trimEnd();
        bw(["edit", "item", item.id], { input: Buffer.from(JSON.stringify(full)).toString("base64") });
      } else {
        const tpl = JSON.parse(bw(["get", "template", "item"]));
        Object.assign(tpl, { type: 2, name, notes: local.trimEnd(), secureNote: { type: 0 }, login: null });
        // 항상 duri 조직의 "duri홈페이지" 컬렉션에 생성
        Object.assign(tpl, { organizationId: scope.orgId, collectionIds: [scope.collectionId], folderId: null });
        bw(["create", "item"], { input: Buffer.from(JSON.stringify(tpl)).toString("base64") });
      }
      console.log("  ✅ 로컬 → 금고 반영");
    }
  }
} catch (e) {
  console.error(`\n❌ ${e.message}`);
  process.exit(1);
}
