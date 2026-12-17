import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/admin";
import LogoutButton from "./LogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto w-full max-w-[1100px] px-6 py-12 md:px-10 md:py-16">
      <header className="flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-3">
          <Image
            src="/logo-ds.png"
            alt=""
            width={60}
            height={40}
            className="h-8 w-auto"
          />
          <span className="text-display text-xl leading-none">
            Duri Studio · Admin
          </span>
        </Link>
        <div className="flex items-center gap-4 text-[13px] text-[color:var(--color-fg-dim)]">
          <span>
            <span className="text-[color:var(--color-muted)]">signed in as </span>
            <span className="text-[color:var(--color-fg)]">{admin.username}</span>
          </span>
          <LogoutButton />
        </div>
      </header>

      <section className="mt-16">
        <p className="eyebrow">Dashboard</p>
        <h1 className="mt-3 text-display text-3xl md:text-4xl">
          두리스튜디오 관리자
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[color:var(--color-fg-dim)]">
          두리스튜디오에서 운영 중인 서비스와 내부 도구를 한 곳에서 열어볼 수
          있어요.
        </p>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <Link
          href="/admin/apps"
          className="group rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/50 p-6 transition hover:border-[color:var(--color-lilac)]"
        >
          <p className="eyebrow !text-[color:var(--color-muted)]">Section</p>
          <h2 className="mt-3 text-display text-2xl">Apps</h2>
          <p className="mt-2 text-[14px] text-[color:var(--color-fg-dim)]">
            두리스튜디오가 만든 서비스·내부 콘솔 바로가기
          </p>
          <span className="mt-6 inline-flex items-center gap-2 text-[13px] text-[color:var(--color-lilac)] transition group-hover:gap-3">
            열기 <span aria-hidden>→</span>
          </span>
        </Link>
      </section>
    </div>
  );
}
