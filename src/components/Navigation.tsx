"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/#studio", label: "Studio" },
  { href: "/#contact", label: "Contact" },
];

export default function Navigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[color:var(--color-bg)]/80 backdrop-blur-2xl"
          : "bg-transparent"
      }`}
    >
      <nav
        aria-label="주 메뉴"
        className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5 md:px-10"
      >
        <Link
          href="/"
          aria-label="Duri Studio 홈으로"
          className="flex items-center gap-3"
        >
          <Image
            src="/icon.png"
            alt=""
            width={40}
            height={40}
            priority
            className="h-8 w-8 rounded-md"
          />
          <span className="text-display text-lg leading-none">
            Duri Studio
          </span>
        </Link>

        <ul className="hidden items-center gap-10 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-[15px] text-[color:var(--color-fg-dim)] transition-colors hover:text-[color:var(--color-fg)]"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/contact"
          className="hidden items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-5 py-2.5 text-[14px] text-[color:var(--color-bg)] transition-all hover:bg-[color:var(--color-lilac-soft)] md:inline-flex"
        >
          프로젝트 의뢰
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-10 w-10 items-center justify-center md:hidden"
        >
          <span className="relative block h-3 w-5" aria-hidden="true">
            <span
              className={`absolute inset-x-0 top-0 h-px bg-[color:var(--color-fg)] transition-transform ${
                open ? "translate-y-1.5 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute inset-x-0 bottom-0 h-px bg-[color:var(--color-fg)] transition-transform ${
                open ? "-translate-y-1 -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="bg-[color:var(--color-bg)] md:hidden"
        >
          <ul className="flex flex-col px-6 py-4">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
