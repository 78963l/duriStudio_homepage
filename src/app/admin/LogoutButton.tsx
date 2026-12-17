"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="rounded-full border border-[color:var(--color-line)] px-3 py-1.5 text-[12px] text-[color:var(--color-fg-dim)] transition hover:border-[color:var(--color-lilac)] hover:text-[color:var(--color-fg)] disabled:opacity-60"
    >
      {busy ? "로그아웃 중…" : "로그아웃"}
    </button>
  );
}
