"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputClass =
  "w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/60 px-4 py-3 text-[15px] text-[color:var(--color-fg)] placeholder:text-[color:var(--color-muted)] outline-none transition focus:border-[color:var(--color-lilac)] focus:bg-[color:var(--color-surface)]";

const labelClass = "mb-2 block text-[13px] text-[color:var(--color-fg-dim)]";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        setError(
          res.status === 401
            ? "아이디 또는 비밀번호가 올바르지 않아요."
            : "로그인에 실패했어요. 잠시 후 다시 시도해 주세요."
        );
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("네트워크 오류예요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-5">
      <div>
        <label className={labelClass} htmlFor="username">
          아이디
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={inputClass}
          required
          autoFocus
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="password">
          비밀번호
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      {error && (
        <div className="rounded-xl border border-[#ff9f9f]/40 bg-[#ff9f9f]/10 px-4 py-3 text-[13px] text-[#ffb7b7]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-[color:var(--color-lilac)] px-6 py-3.5 text-[15px] text-[color:var(--color-bg)] transition-all hover:bg-[color:var(--color-lilac-soft)] disabled:cursor-not-allowed disabled:bg-[color:var(--color-muted)]"
      >
        {busy ? "로그인 중…" : "로그인"}
      </button>
    </form>
  );
}
