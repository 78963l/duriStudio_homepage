const services = [
  {
    title: "Product Design",
    description:
      "저희는 리서치부터 디자인, 구현까지 하나의 톤으로 끌고 갑니다. 외주도 '제품' 관점에서 접근합니다.",
  },
  {
    title: "Web",
    description:
      "Next.js를 주력으로, Node.js 기반 API까지 함께 다룹니다. 브랜드 사이트·랜딩·쇼핑몰·어드민을 디자인·모션·성능·SEO와 함께 설계합니다.",
  },
  {
    title: "App",
    description:
      "React Native를 주력으로 iOS·Android를 한 코드베이스로 출시합니다. 저희는 짧은 사이클로 MVP를 공개하고, 운영 데이터를 바탕으로 다음 버전을 설계합니다.",
  },
  {
    title: "AI Integration",
    description:
      "LLM·음성·비전을 제품에 녹입니다. 저희는 데모가 아닌 실제 사용자 경험으로 설계합니다.",
  },
];

export default function Services() {
  return (
    <section id="services" className="px-6 py-32 md:px-10 md:py-48">
      <div className="mx-auto w-full max-w-[1200px]">
        <span className="eyebrow">Services</span>
        <h2 className="mt-4 max-w-2xl text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-6xl">
          <span className="text-display">작은 범위를</span>
          <br />
          <span className="text-display-italic text-[color:var(--color-lilac)]">
            깊게
          </span>{" "}
          <span className="text-display">다룹니다.</span>
        </h2>

        <ul className="mt-20 grid gap-y-14 md:grid-cols-2 md:gap-x-16">
          {services.map((s) => (
            <li key={s.title}>
              <h3 className="text-display text-3xl font-light tracking-[-0.02em] md:text-4xl">
                {s.title}
              </h3>
              <p className="mt-4 max-w-md text-[16px] leading-[1.75] text-[color:var(--color-fg-dim)]">
                {s.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
