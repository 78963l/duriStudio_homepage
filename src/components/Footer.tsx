"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const columns = [
  {
    title: "Studio",
    links: [
      { href: "/#work", label: "Work" },
      { href: "/#services", label: "Services" },
      { href: "/#studio", label: "About" },
    ],
  },
  {
    title: "Products",
    links: [
      { href: "/work/zadal", label: "Zadal" },
      { href: "/work/sayrider", label: "SayRider" },
    ],
  },
  {
    title: "Contact",
    links: [
      { href: "mailto:zadal.official@gmail.com", label: "Email" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="px-6 pb-10 pt-24 md:px-10 md:pt-32" role="contentinfo">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="grid gap-12 border-t border-[color:var(--color-line)] pt-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/logo-ds.png"
                alt=""
                width={60}
                height={40}
                className="h-8 w-auto"
              />
              <span className="text-display text-2xl leading-none">
                Duri Studio
              </span>
            </div>
            <p className="mt-6 max-w-sm text-[15px] leading-[1.7] text-[color:var(--color-fg-dim)]">
              앱과 웹을 만드는 디지털 스튜디오. 브랜드의 다음 제품을 함께
              만듭니다.
            </p>
          </div>

          {columns.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="md:col-span-2"
            >
              <h2 className="eyebrow !text-[color:var(--color-muted)]">
                {col.title}
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-[15px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-lilac)]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="md:col-span-1" aria-hidden="true" />
        </div>

        <div className="mt-16 flex flex-col gap-2 text-[13px] text-[color:var(--color-muted)] md:flex-row md:items-center md:justify-between">
          <small>© {new Date().getFullYear()} Duri Studio</small>
          <address className="not-italic">Seoul, KR</address>
        </div>
      </div>
    </footer>
  );
}
