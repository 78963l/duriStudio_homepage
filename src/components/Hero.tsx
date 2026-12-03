import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden px-6 py-32 md:px-10">
      <div className="pointer-events-none absolute left-[-10%] top-[20%] -z-10 h-[520px] w-[520px] rounded-full bg-[color:var(--color-lilac)] opacity-[0.12] blur-[160px]" />
      <div className="pointer-events-none absolute right-[-10%] bottom-[10%] -z-10 h-[420px] w-[420px] rounded-full bg-[color:var(--color-violet-deep)] opacity-60 blur-[160px]" />

      <div className="mx-auto w-full max-w-[1200px]">
        <span className="eyebrow animate-reveal">Duri Studio · Seoul</span>

        <h1
          className="animate-reveal mt-6 text-[14vw] font-light leading-[1] tracking-[-0.04em] md:text-[7.5vw]"
          style={{ animationDelay: "0.1s" }}
        >
          <span className="text-display">앱과 웹,</span>
          <br />
          <span className="text-display">처음부터 </span>
          <span className="text-display-italic text-[color:var(--color-lilac)]">
            끝까지.
          </span>
        </h1>

        <p
          className="animate-reveal mt-10 max-w-xl text-[18px] leading-[1.75] text-[color:var(--color-fg-dim)]"
          style={{ animationDelay: "0.2s" }}
        >
          저희 두리스튜디오는 자체 서비스를 직접 만들고 운영해온 경험을
          바탕으로, 브랜드의 디지털 제품을 기획·디자인·개발·운영까지 하나의
          톤으로 만듭니다.
        </p>

        <div
          className="animate-reveal mt-12 flex flex-wrap items-center gap-4"
          style={{ animationDelay: "0.3s" }}
        >
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-lilac)] px-6 py-3.5 text-[15px] text-[color:var(--color-bg)] transition-all hover:bg-[color:var(--color-lilac-soft)]"
          >
            프로젝트 문의하기
            <span aria-hidden>→</span>
          </Link>
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 px-2 py-3.5 text-[15px] text-[color:var(--color-fg-dim)] hover:text-[color:var(--color-fg)]"
          >
            작업 둘러보기
          </Link>
        </div>
      </div>
    </section>
  );
}
