import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { BreadcrumbJsonLd, ContactPageJsonLd } from "@/components/JsonLd";

const CONTACT_DESCRIPTION =
  "두리스튜디오에 프로젝트를 문의해 주세요. 48시간 안에 회신드리고, 1시간 무료 디스커버리 미팅 후 제안서를 전달합니다.";

export const metadata: Metadata = {
  title: "Contact — 프로젝트 문의",
  description: CONTACT_DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: "/contact",
    title: "Contact — Duri Studio",
    description: CONTACT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact — Duri Studio",
    description: CONTACT_DESCRIPTION,
  },
};

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden bg-[color:var(--color-bg)] px-6 pb-32 pt-32 md:px-10 md:pt-40">
      <ContactPageJsonLd />
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[color:var(--color-lilac)] opacity-[0.08] blur-[160px]" />

      <div className="relative mx-auto w-full max-w-[880px]">
        <span className="eyebrow">Contact</span>
        <h1 className="mt-4 text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-6xl">
          <span className="text-display">프로젝트를</span>{" "}
          <span className="text-display-italic text-[color:var(--color-lilac-soft)]">
            들려주세요.
          </span>
        </h1>
        <p className="mt-6 whitespace-nowrap text-[16px] leading-[1.75] text-[color:var(--color-fg-dim)]">
          아래 항목을 채워 보내주시면 48시간 안에 회신드리고, 1시간 무료 디스커버리 미팅 후에만 제안서를 보내드립니다.
        </p>

        <div className="mt-14 rounded-3xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]/30 p-8 md:p-10">
          <ContactForm />
        </div>

        <p className="mt-10 text-[13px] leading-[1.7] text-[color:var(--color-fg-dim)]/70">
          자체 서비스(Zadal·SayRider) 운영과 충돌하지 않는 프로젝트만 받습니다.
          경쟁 제품은 정중히 사양합니다.
        </p>
      </div>
    </section>
  );
}
