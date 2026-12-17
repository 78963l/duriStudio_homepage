import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/projects";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block">
      <div
        className="relative h-[400px] w-full overflow-hidden rounded-lg md:h-[520px]"
        style={{
          background: project.heroImage
            ? "var(--color-surface)"
            : `linear-gradient(135deg, ${project.color}33 0%, var(--color-surface) 100%)`,
        }}
      >
        {project.heroImage ? (
          <Image
            src={project.heroImage}
            alt={`${project.name} — ${project.tagline}`}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span
              className="text-display text-[22vw] leading-none opacity-30 md:text-[12vw]"
              style={{ color: project.color }}
            >
              {project.name}
            </span>
            <span className="absolute bottom-6 left-6 text-[13px] text-[color:var(--color-muted)]">
              {project.status}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-12 items-baseline gap-4">
        <div className="col-span-12 md:col-span-7">
          <h3 className="text-display text-3xl font-light tracking-[-0.02em] md:text-4xl">
            {project.name}
          </h3>
          <p className="mt-2 text-[16px] leading-[1.6] text-[color:var(--color-fg-dim)]">
            {project.tagline}
          </p>
        </div>
        <div className="col-span-12 flex items-baseline justify-between gap-6 text-[13px] text-[color:var(--color-muted)] md:col-span-5 md:justify-end">
          <span>{project.category}</span>
          <span>{project.year}</span>
          <span className="text-[color:var(--color-lilac)] transition-transform group-hover:translate-x-1">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
