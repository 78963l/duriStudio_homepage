"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type AdminApp = {
  id: number;
  name: string;
  description: string | null;
  url: string;
  sort_order: number;
};

type FormState = {
  name: string;
  description: string;
  url: string;
  sort_order: string;
};

const emptyForm: FormState = { name: "", description: "", url: "", sort_order: "" };

const inputClass =
  "w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/60 px-4 py-2.5 text-[14px] text-[color:var(--color-fg)] placeholder:text-[color:var(--color-muted)] outline-none transition focus:border-[color:var(--color-lilac)] focus:bg-[color:var(--color-surface)]";
const labelClass = "mb-1.5 block text-[12px] text-[color:var(--color-fg-dim)]";
const errorClass = "mt-1 text-[11.5px] text-[#ff9f9f]";

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export default function AppsManager({ initialApps }: { initialApps: AdminApp[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);

  function resetForm() {
    setForm(emptyForm);
    setErrors({});
    setTopError(null);
  }

  function openNew() {
    setEditingId(null);
    resetForm();
    setShowNew(true);
  }

  function openEdit(app: AdminApp) {
    setShowNew(false);
    setEditingId(app.id);
    setErrors({});
    setTopError(null);
    setForm({
      name: app.name,
      description: app.description ?? "",
      url: app.url,
      sort_order: String(app.sort_order),
    });
  }

  function cancel() {
    setEditingId(null);
    setShowNew(false);
    resetForm();
  }

  function refresh() {
    startTransition(() => router.refresh());
  }

  async function save() {
    if (busy) return;
    setBusy(true);
    setErrors({});
    setTopError(null);
    const payload = {
      name: form.name,
      description: form.description,
      url: form.url,
      sort_order: form.sort_order,
    };
    const isEdit = editingId !== null;
    const url = isEdit ? `/api/admin/apps/${editingId}` : "/api/admin/apps";
    try {
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        errors?: Record<string, string>;
      };
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        else setTopError("저장에 실패했어요. 잠시 후 다시 시도해 주세요.");
        setBusy(false);
        return;
      }
      cancel();
      refresh();
    } catch (err) {
      console.error(err);
      setTopError("네트워크 오류예요.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(app: AdminApp) {
    if (busy) return;
    const ok = window.confirm(`"${app.name}" 앱을 삭제할까요?`);
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/apps/${app.id}`, { method: "DELETE" });
      if (!res.ok) {
        setTopError("삭제에 실패했어요.");
        return;
      }
      if (editingId === app.id) cancel();
      refresh();
    } catch (err) {
      console.error(err);
      setTopError("네트워크 오류예요.");
    } finally {
      setBusy(false);
    }
  }

  const formOpen = showNew || editingId !== null;
  const isEditing = editingId !== null;

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-display text-lg">등록된 앱 ({initialApps.length})</h2>
        {!formOpen && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-4 py-2 text-[13px] text-[color:var(--color-bg)] transition hover:bg-[color:var(--color-lilac-soft)]"
          >
            + 앱 추가
          </button>
        )}
      </div>

      {formOpen && (
        <div className="mt-5 rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] text-[color:var(--color-fg)]">
              {isEditing ? "앱 수정" : "새 앱 추가"}
            </h3>
            <button
              type="button"
              onClick={cancel}
              className="text-[12px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
            >
              취소
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="app_name">이름</label>
              <input
                id="app_name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                maxLength={100}
                placeholder="예) Zadal"
              />
              {errors.name && <p className={errorClass}>{errors.name}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="app_url">URL</label>
              <input
                id="app_url"
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                className={inputClass}
                placeholder="https://..."
              />
              {errors.url && <p className={errorClass}>{errors.url}</p>}
            </div>
            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="app_desc">설명</label>
              <input
                id="app_desc"
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputClass}
                maxLength={500}
                placeholder="타일에 표시할 한 줄 설명"
              />
              {errors.description && <p className={errorClass}>{errors.description}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="app_sort">
                정렬 순서 <span className="text-[color:var(--color-muted)]">(비워두면 맨 뒤)</span>
              </label>
              <input
                id="app_sort"
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                className={inputClass}
                placeholder="10, 20, 30…"
              />
              {errors.sort_order && <p className={errorClass}>{errors.sort_order}</p>}
            </div>
          </div>

          {topError && (
            <div className="mt-4 rounded-xl border border-[#ff9f9f]/40 bg-[#ff9f9f]/10 px-3 py-2 text-[12.5px] text-[#ffb7b7]">
              {topError}
            </div>
          )}

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-5 py-2 text-[13px] text-[color:var(--color-bg)] transition hover:bg-[color:var(--color-lilac-soft)] disabled:cursor-not-allowed disabled:bg-[color:var(--color-muted)]"
            >
              {busy ? "저장 중…" : isEditing ? "변경 저장" : "앱 추가"}
            </button>
            <button
              type="button"
              onClick={cancel}
              className="text-[12px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {!formOpen && topError && (
        <div className="mt-4 rounded-xl border border-[#ff9f9f]/40 bg-[#ff9f9f]/10 px-3 py-2 text-[12.5px] text-[#ffb7b7]">
          {topError}
        </div>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {initialApps.map((app) => (
          <li
            key={app.id}
            className="group relative flex h-full flex-col rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/50 p-6 transition hover:border-[color:var(--color-lilac)]"
          >
            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 flex-col"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-bg)]">
                <Image
                  src="/icon.png"
                  alt=""
                  width={48}
                  height={48}
                  className="h-9 w-9 rounded-md"
                />
              </div>
              <h2 className="mt-5 text-display text-xl">{app.name}</h2>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[color:var(--color-fg-dim)]">
                {app.description || " "}
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-[12px] text-[color:var(--color-muted)]">
                {hostOf(app.url)}
                <span aria-hidden className="text-[color:var(--color-lilac)]">↗</span>
              </span>
            </a>

            <div className="mt-4 flex items-center gap-2 border-t border-[color:var(--color-line)] pt-3">
              <button
                type="button"
                onClick={() => openEdit(app)}
                className="rounded-full border border-[color:var(--color-line)] px-3 py-1 text-[11.5px] text-[color:var(--color-fg-dim)] transition hover:border-[color:var(--color-lilac)] hover:text-[color:var(--color-fg)]"
              >
                수정
              </button>
              <button
                type="button"
                onClick={() => remove(app)}
                className="rounded-full border border-[color:var(--color-line)] px-3 py-1 text-[11.5px] text-[color:var(--color-fg-dim)] transition hover:border-[#ff9f9f]/60 hover:text-[#ffb7b7]"
              >
                삭제
              </button>
              <span className="ml-auto text-[11px] text-[color:var(--color-muted)]">
                #{app.sort_order}
              </span>
            </div>
          </li>
        ))}
      </ul>

      {pending && (
        <p className="mt-4 text-[12px] text-[color:var(--color-muted)]">새로고침 중…</p>
      )}
    </div>
  );
}
