import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/lib/projects";
import { BreadcrumbJsonLd, ProjectJsonLd } from "@/components/JsonLd";

export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const title = `${project.name} — ${project.tagline}`;
  const description = project.description;
  const url = `/work/${project.slug}`;
  const image = project.heroImage ?? "/opengraph-image.png";

  return {
    title: project.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${project.name} — ${project.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const next = projects.find((p) => p.slug !== project.slug);
  const inDev = project.status === "In Development";
  const accent = project.color;

  return (
    <article style={{ ["--accent" as string]: accent }}>
      <ProjectJsonLd project={project} />
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: "/" },
          { name: "Work", url: "/work" },
          { name: project.name, url: `/work/${project.slug}` },
        ]}
      />
      {/* Header */}
      <section className="px-6 pt-32 md:px-10 md:pt-40">
        <div className="mx-auto w-full max-w-[1200px]">
          <Link
            href="/work"
            className="text-[14px] text-[color:var(--color-muted)] hover:text-[color:var(--color-fg)]"
          >
            ← Work
          </Link>

          <div className="mt-16 grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <span
                className="text-[13px] tracking-[0.02em]"
                style={{ color: accent }}
              >
                {project.category} · {project.year}
              </span>
              <h1 className="mt-4 text-6xl font-light leading-[0.95] tracking-[-0.04em] md:text-[9vw]">
                <span className="text-display">{project.name}</span>
              </h1>
            </div>
            <div className="md:col-span-4">
              <p className="text-[17px] leading-[1.55] text-[color:var(--color-fg-dim)]">
                {project.tagline}
              </p>
              {project.link && (
                <Link
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-[14px] hover:opacity-80"
                  style={{ color: accent }}
                >
                  {project.link.replace(/^https?:\/\//, "")} ↗
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Hero image — wider breakout */}
      {project.heroImage && !inDev && (
        <section className="mt-20 px-6 md:mt-32 md:px-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl">
              <Image
                src={project.heroImage}
                alt={`${project.name} — ${project.tagline}`}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 1400px, 100vw"
                priority
              />
            </div>
            <div className="mt-4 flex items-baseline justify-between text-[12px] text-[color:var(--color-muted)]">
              <span>Fig. 01 — {project.name} 메인 비주얼</span>
              <span style={{ color: accent }}>●</span>
            </div>
          </div>
        </section>
      )}

      {inDev && (
        <section className="mt-20 px-6 md:px-10">
          <div
            className="mx-auto flex h-[50vh] w-full max-w-[1200px] items-center justify-center overflow-hidden rounded-xl md:h-[60vh]"
            style={{
              background: `linear-gradient(135deg, ${accent}33 0%, var(--color-surface) 100%)`,
            }}
          >
            <div className="text-center">
              <p className="text-[13px]" style={{ color: accent }}>
                In Development
              </p>
              <p className="text-display mt-4 text-5xl font-light md:text-7xl">
                {project.name}
              </p>
              <p className="mt-6 text-[color:var(--color-fg-dim)]">
                세부 내용은 공개 시점에 업데이트됩니다.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Lead quote */}
      <section className="px-6 py-28 md:px-10 md:py-40">
        <div className="mx-auto w-full max-w-[1100px]">
          <div className="relative">
            <span
              className="text-display absolute -left-6 -top-10 text-7xl leading-none opacity-30 md:-left-10 md:-top-20 md:text-[9rem]"
              style={{ color: accent }}
              aria-hidden
            >
              &ldquo;
            </span>
            <p className="text-display-italic text-4xl font-light leading-[1.15] tracking-[-0.02em] md:text-7xl">
              {project.lead}
            </p>
          </div>
        </div>
      </section>

      {/* Info strip */}
      {!inDev && (
        <section className="px-6 md:px-10">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="grid grid-cols-2 gap-y-10 border-y border-[color:var(--color-line)] py-10 text-[14px] md:grid-cols-5 md:gap-y-0">
              {[
                { label: "Role", value: project.role.join(", ") },
                { label: "Stack", value: project.stack.join(" · ") },
                { label: "Platform", value: project.platform },
                { label: "Status", value: project.status },
                { label: "Year", value: project.year },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className={`${
                    i > 0 ? "md:border-l md:border-[color:var(--color-line)] md:pl-6" : ""
                  }`}
                >
                  <dt
                    className="text-[11px] uppercase tracking-[0.08em]"
                    style={{ color: accent }}
                  >
                    {item.label}
                  </dt>
                  <dd className="mt-3 leading-[1.5] text-[color:var(--color-fg-dim)]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Overview body — proper reading column */}
      {!inDev && (
        <section className="px-6 py-28 md:px-10 md:py-40">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="grid gap-12 md:grid-cols-12">
              <div className="md:col-span-3">
                <div className="sticky top-32">
                  <span
                    className="text-[11px] uppercase tracking-[0.1em]"
                    style={{ color: accent }}
                  >
                    01 — Overview
                  </span>
                  <p className="mt-3 text-[13px] leading-[1.6] text-[color:var(--color-muted)]">
                    왜 종합몰이 아니라 자취생만을 위한 쇼핑몰인가.
                  </p>
                </div>
              </div>
              <div className="md:col-span-8 md:col-start-5">
                {project.bodyParagraphs.map((p, i) => (
                  <p
                    key={i}
                    className={`text-[18px] leading-[1.9] text-[color:var(--color-fg)] ${
                      i === 0 ? "" : "mt-8"
                    }`}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Challenges — card columns */}
      {!inDev && project.challenges.length > 0 && (
        <section className="px-6 py-28 md:px-10 md:py-40">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="grid gap-12 md:grid-cols-12">
              <div className="md:col-span-3">
                <span
                  className="text-[11px] uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  02 — Challenges
                </span>
                <h3 className="text-display mt-4 text-3xl font-light leading-[1.2] md:text-4xl">
                  좁지만
                  <br />
                  깊게 다루기
                </h3>
              </div>

              <div className="grid gap-6 md:col-span-9 md:grid-cols-3">
                {project.challenges.map((c, i) => (
                  <div
                    key={i}
                    className="flex flex-col rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-7"
                  >
                    <span
                      className="text-display text-5xl leading-none md:text-6xl"
                      style={{ color: accent }}
                    >
                      0{i + 1}
                    </span>
                    <h4 className="text-display mt-10 text-2xl leading-tight tracking-[-0.02em]">
                      {c.title}
                    </h4>
                    <p className="mt-4 text-[14px] leading-[1.75] text-[color:var(--color-fg-dim)]">
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Screens — staggered */}
      {project.gallery && project.gallery.length > 0 && !inDev && (
        <section className="relative overflow-hidden px-6 py-28 md:px-10 md:py-40">
          <div
            className="pointer-events-none absolute right-[-15%] top-[20%] h-[500px] w-[500px] rounded-full opacity-[0.07] blur-[160px]"
            style={{ backgroundColor: accent }}
          />
          <div className="relative mx-auto w-full max-w-[1400px]">
            <div className="flex items-end justify-between">
              <div>
                <span
                  className="text-[11px] uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  03 — Screens
                </span>
                <h3 className="text-display mt-4 text-3xl font-light leading-[1.2] md:text-5xl">
                  손 안에서
                </h3>
              </div>
              <span className="text-[12px] text-[color:var(--color-muted)]">
                iOS · {project.gallery.length} screens
              </span>
            </div>

            <div className="mt-16 grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-10">
              {project.gallery.map((src, i) => (
                <div
                  key={src}
                  className={`${
                    i === 1 ? "md:mt-20" : i === 2 ? "md:mt-8" : ""
                  }`}
                >
                  <div className="relative aspect-[9/19] overflow-hidden rounded-[22px] border border-[color:var(--color-line)] bg-[color:var(--color-surface)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)]">
                    <Image
                      src={src}
                      alt={`${project.name} 앱 화면 ${i + 1} — ${project.tagline}`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 30vw, 50vw"
                    />
                  </div>
                  <p className="mt-4 text-[12px] text-[color:var(--color-muted)]">
                    Fig. 0{i + 2} — Screen {i + 1}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Outcome — big quotes */}
      {!inDev && project.results.length > 0 && (
        <section className="px-6 py-28 md:px-10 md:py-40">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="grid gap-12 md:grid-cols-12">
              <div className="md:col-span-3">
                <span
                  className="text-[11px] uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  04 — Outcome
                </span>
              </div>
              <ul className="space-y-10 md:col-span-9">
                {project.results.map((r, i) => (
                  <li
                    key={i}
                    className="border-t border-[color:var(--color-line)] pt-6"
                  >
                    <span
                      className="text-display text-xl"
                      style={{ color: accent }}
                    >
                      0{i + 1}
                    </span>
                    <p className="text-display mt-3 text-3xl font-light leading-[1.3] tracking-[-0.02em] md:text-4xl">
                      {r}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Next */}
      {next && (
        <section className="px-6 pb-32 md:px-10 md:pb-48">
          <div className="mx-auto w-full max-w-[1200px]">
            <Link
              href={`/work/${next.slug}`}
              className="group flex items-center justify-between border-t border-[color:var(--color-line)] pt-10"
            >
              <div>
                <span className="text-[11px] uppercase tracking-[0.1em] text-[color:var(--color-muted)]">
                  다음 프로젝트
                </span>
                <h3 className="text-display mt-3 text-4xl font-light tracking-[-0.03em] md:text-6xl">
                  {next.name}
                </h3>
              </div>
              <span className="text-2xl transition-transform group-hover:translate-x-2">
                →
              </span>
            </Link>
          </div>
        </section>
      )}
    </article>
  );
}
