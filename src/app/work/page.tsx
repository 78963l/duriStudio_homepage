import type { Metadata } from "next";
import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/projects";
import { BreadcrumbJsonLd } from "@/components/JsonLd";

const WORK_DESCRIPTION =
  "두리스튜디오가 직접 만든 자체 서비스와 선별된 외주 프로젝트. 자달(Zadal) 쇼핑몰, 개발 중인 SayRider 등 브랜드의 디지털 제품 사례를 소개합니다.";

export const metadata: Metadata = {
  title: "Work — 저희가 만든 것들",
  description: WORK_DESCRIPTION,
  alternates: { canonical: "/work" },
  openGraph: {
    type: "website",
    url: "/work",
    title: "Work — Duri Studio",
    description: WORK_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Work — Duri Studio",
    description: WORK_DESCRIPTION,
  },
};

export default function WorkPage() {
  return (
    <section className="px-6 pb-32 pt-32 md:px-10 md:pb-48 md:pt-48">
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: "/" },
          { name: "Work", url: "/work" },
        ]}
      />
      <div className="mx-auto w-full max-w-[1200px]">
        <Link
          href="/"
          className="text-[14px] text-[color:var(--color-muted)] hover:text-[color:var(--color-fg)]"
        >
          ← 돌아가기
        </Link>

        <div className="mt-16">
          <span className="eyebrow">Work</span>
          <h1 className="mt-4 text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-7xl">
            <span className="text-display">저희가</span>{" "}
            <span className="text-display-italic text-[color:var(--color-lilac)]">
              만든 것들.
            </span>
          </h1>
          <p className="mt-10 max-w-xl text-[17px] leading-[1.75] text-[color:var(--color-fg-dim)]">
            저희는 자체 서비스를 운영하면서 외주 프로젝트는 분기에 1–2건만
            받습니다. NDA 하에 진행된 프로젝트는 요청 시 개별 공유드립니다.
          </p>
        </div>

        <div className="mt-20 grid gap-16 md:grid-cols-2 md:gap-10">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
