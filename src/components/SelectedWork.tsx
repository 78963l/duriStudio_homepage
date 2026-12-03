import Link from "next/link";
import ProjectCard from "./ProjectCard";
import { projects } from "@/lib/projects";

export default function SelectedWork() {
  return (
    <section id="work" className="px-6 py-32 md:px-10 md:py-48">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow">Selected Work</span>
            <h2 className="mt-4 text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-6xl">
              <span className="text-display">직접 만든</span>{" "}
              <span className="text-display-italic text-[color:var(--color-lilac)]">
                제품들.
              </span>
            </h2>
          </div>
          <Link
            href="/work"
            className="text-[15px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-lilac)]"
          >
            전체 보기 →
          </Link>
        </div>

        <div className="mt-16 grid gap-16 md:grid-cols-2 md:gap-10">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
