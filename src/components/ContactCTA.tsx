import Link from "next/link";

export default function ContactCTA() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[color:var(--color-violet-deep)] px-6 py-32 md:px-10 md:py-48"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--color-lilac)] opacity-[0.15] blur-[160px]" />

      <div className="relative mx-auto w-full max-w-[1200px]">
        <span className="eyebrow">Contact</span>
        <h2 className="mt-4 text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-7xl">
          <span className="text-display">프로젝트가 있다면</span>
          <br />
          <span className="text-display-italic text-[color:var(--color-lilac-soft)]">
            편하게 보내주세요.
          </span>
        </h2>

        <p className="mt-10 max-w-xl text-[18px] leading-[1.75] text-[color:var(--color-fg-dim)]">
          간단한 한 줄이면 충분합니다. 저희가 48시간 안에 회신드리고, 1시간
          무료 디스커버리 미팅 후에만 제안서를 보내드립니다.
        </p>

        <div className="mt-14 flex flex-wrap items-center gap-4">
          <Link
            href="mailto:zadal.official@gmail.com"
            className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-6 py-3.5 text-[15px] text-[color:var(--color-bg)] transition-all hover:bg-[color:var(--color-lilac-soft)]"
          >
            zadal.official@gmail.com
            <span aria-hidden>→</span>
          </Link>
          <Link
            href="https://cal.com/duri"
            className="inline-flex items-center gap-2 px-2 py-3.5 text-[15px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
          >
            30분 미팅 바로 예약
          </Link>
        </div>

        <p className="mt-20 max-w-xl text-[14px] leading-[1.7] text-[color:var(--color-fg-dim)]/70">
          저희는 자체 서비스(Zadal·SayRider) 운영과 충돌하지 않는 프로젝트만
          받습니다. 경쟁 제품은 정중히 사양합니다.
        </p>
      </div>
    </section>
  );
}
