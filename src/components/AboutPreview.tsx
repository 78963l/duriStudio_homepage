export default function AboutPreview() {
  return (
    <section id="studio" className="px-6 py-32 md:px-10 md:py-48">
      <div className="mx-auto w-full max-w-[1200px]">
        <span className="eyebrow">Studio</span>
        <h2 className="mt-4 max-w-3xl text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-6xl">
          <span className="text-display">처음부터</span>{" "}
          <span className="text-display-italic text-[color:var(--color-lilac)]">
            끝까지,
          </span>
          <br />
          <span className="text-display">같은 톤으로.</span>
        </h2>

        <div className="mt-16 grid gap-10 md:grid-cols-12">
          <p className="md:col-span-7 md:col-start-1 text-[18px] leading-[1.8] text-[color:var(--color-fg-dim)]">
            저희는 기획–디자인–엔지니어링을 하나의 톤으로 끌고 가는 디지털
            스튜디오입니다. 전달 과정에서 의도가 흐려지는 것이 가장 비싼
            비용이라고 믿기 때문에, 범위를 넓히기보다 좁게 다루는 쪽을
            택했습니다.
          </p>
          <p className="md:col-span-7 md:col-start-1 text-[16px] leading-[1.8] text-[color:var(--color-muted)]">
            저희는 자체 서비스 <span className="text-[color:var(--color-fg-dim)]">자달(Zadal)</span>을
            운영하며, 다음 서비스 <span className="text-[color:var(--color-fg-dim)]">SayRider</span>를
            준비하고 있습니다. 외주 프로젝트는 자체 서비스 운영에 지장이 가지
            않는 범위에서만 받습니다.
          </p>
        </div>
      </div>
    </section>
  );
}
