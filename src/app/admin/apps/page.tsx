import Link from "next/link";
import { listApps, requireAdmin } from "@/lib/admin";
import AppsManager from "./AppsManager";

export const dynamic = "force-dynamic";

export default async function AdminAppsPage() {
  await requireAdmin();
  const apps = await listApps();

  return (
    <div className="mx-auto w-full max-w-[1100px] px-6 py-12 md:px-10 md:py-16">
      <nav className="text-[13px] text-[color:var(--color-fg-dim)]">
        <Link
          href="/admin"
          className="hover:text-[color:var(--color-fg)]"
        >
          ← Dashboard
        </Link>
      </nav>

      <header className="mt-6">
        <p className="eyebrow">Apps</p>
        <h1 className="mt-3 text-display text-3xl md:text-4xl">
          두리스튜디오가 만든 것들
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[color:var(--color-fg-dim)]">
          타일을 누르면 새 창에서 열려요. 아래 폼으로 앱을 추가하거나, 타일
          우측의 메뉴로 수정·삭제할 수 있어요.
        </p>
      </header>

      <AppsManager initialApps={apps} />
    </div>
  );
}
