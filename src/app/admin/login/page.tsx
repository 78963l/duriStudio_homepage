import { redirect } from "next/navigation";
import { getCurrentAdmin, ensureAdminSchema } from "@/lib/admin";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  await ensureAdminSchema();
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <p className="eyebrow">Duri Studio</p>
          <h1 className="mt-3 text-display text-3xl">Admin</h1>
          <p className="mt-3 text-[14px] text-[color:var(--color-fg-dim)]">
            관리자 계정으로 로그인해 주세요.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
