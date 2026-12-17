import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin · Duri Studio",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[color:var(--color-bg)] text-[color:var(--color-fg)]">
      {children}
    </div>
  );
}
