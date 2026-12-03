const steps = [
  {
    no: "01",
    title: "듣기",
    description:
      "저희는 요청 받은 그대로 만들지 않습니다. 문제를 다시 쓰고, 진짜 해결해야 하는 것부터 함께 정의합니다.",
  },
  {
    no: "02",
    title: "잡기",
    description:
      "저희가 컨셉과 핵심 화면을 확정합니다. 이 단계가 끝나면 완성된 모습이 한 장의 무드보드로 설명됩니다.",
  },
  {
    no: "03",
    title: "만들기",
    description:
      "저희는 짧은 주기로 빌드와 데모를 반복합니다. 매주 금요일 빌드를 공유하고 월요일에 방향을 조정합니다.",
  },
  {
    no: "04",
    title: "운영",
    description:
      "런칭이 끝이 아닙니다. 저희는 1개월 하이퍼케어와 3개월 운영 지원을 기본 포함하고, 숫자를 보고 다음 라운드를 설계합니다.",
  },
];

export default function Approach() {
  return (
    <section id="approach" className="bg-[color:var(--color-surface)] px-6 py-32 md:px-10 md:py-48">
      <div className="mx-auto w-full max-w-[1200px]">
        <span className="eyebrow">Process</span>
        <h2 className="mt-4 max-w-2xl text-5xl font-light leading-[1.1] tracking-[-0.03em] md:text-6xl">
          <span className="text-display">네 단계로</span>{" "}
          <span className="text-display-italic text-[color:var(--color-lilac)]">
            차근차근.
          </span>
        </h2>

        <ol className="mt-20 grid gap-y-14 md:grid-cols-2 md:gap-x-16">
          {steps.map((s) => (
            <li key={s.no}>
              <span className="text-display text-sm text-[color:var(--color-lilac)]">
                {s.no}
              </span>
              <h3 className="text-display mt-3 text-3xl font-light tracking-[-0.02em] md:text-4xl">
                {s.title}
              </h3>
              <p className="mt-3 max-w-md text-[16px] leading-[1.75] text-[color:var(--color-fg-dim)]">
                {s.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
