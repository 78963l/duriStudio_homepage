export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  year: string;
  role: string[];
  stack: string[];
  category: string;
  platform: string;
  status: "Live" | "In Development" | "Archived";
  link?: string;
  color: string;
  heroImage?: string;
  gallery?: string[];
  lead: string;
  bodyParagraphs: string[];
  categories?: { name: string }[];
  challenges: { title: string; body: string }[];
  results: string[];
};

export const projects: Project[] = [
  {
    slug: "zadal",
    name: "Zadal",
    tagline: "자취의 질을 높이다 — 자취생을 위한 생활용품 쇼핑 플랫폼",
    description:
      "자취생에게 꼭 필요한 주방·생활·수납·인테리어 용품을 모은 쇼핑몰.",
    year: "2025 — 2026",
    role: ["저희 자체 서비스 — 기획부터 운영까지"],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Tailwind CSS",
      "Nginx · PM2",
      "Kakao Login",
    ],
    category: "E-commerce",
    platform: "Web · Mobile",
    status: "Live",
    link: "https://zadal.co.kr",
    color: "#f7956b",
    heroImage: "/work/zadal/hero.png",
    gallery: [
      "/work/zadal/app-1.png",
      "/work/zadal/app-2.png",
      "/work/zadal/app-3.png",
    ],
    lead: "자취생이 꼭 필요한 것만, 좁고 깊게.",
    bodyParagraphs: [
      "자달은 '자취의 달인'이라는 이름대로, 자취생이 꼭 사야 하는 생활용품만 큐레이션해 파는 쇼핑 플랫폼입니다. 저희는 종합몰 모델을 처음부터 배제하고, 좁은 타겟의 하루 동선을 전부 커버하는 카테고리 구조를 다시 설계했습니다.",
      "쇼핑 경험의 모든 레이어 — 카테고리, 상품 큐레이션, 주문·배송 플로우, 알림, 리뷰 — 를 자취생의 맥락 안에서 다시 짰습니다. 외부 솔루션에 얹지 않고 Next.js 단일 스택으로 통합해, 디자인·데이터·운영을 하나의 흐름으로 다루도록 구조화했습니다.",
    ],
    categories: [
      { name: "주방용품" },
      { name: "생활용품" },
      { name: "침구·수납" },
      { name: "청소용품" },
      { name: "욕실용품" },
      { name: "식품·간식" },
      { name: "가전·디지털" },
      { name: "인테리어" },
      { name: "홈트·운동" },
    ],
    challenges: [
      {
        title: "좁은 타겟의 전체 생활",
        body: "주방부터 홈트까지, 자취생의 하루 동선을 전부 커버하는 카테고리 구조를 다시 설계했습니다.",
      },
      {
        title: "단일 스택으로 통합",
        body: "프론트·어드민·백엔드를 Next.js 한 저장소로 묶어 유지보수와 배포 흐름을 단순화했습니다.",
      },
      {
        title: "로그인부터 운영까지 자체 구현",
        body: "카카오 로그인·주문·배송·알림·리뷰까지 쇼핑몰 전체 흐름을 외부 솔루션 없이 구축했습니다.",
      },
    ],
    results: [
      "zadal.co.kr 운영 중",
      "외부 솔루션 없이 쇼핑몰 전 영역을 자체 구축",
      "자취 특화 큐레이션으로 재구매 중심의 운영 구조",
    ],
  },
  {
    slug: "sayrider",
    name: "SayRider",
    tagline: "개발 중 — 2027 공개 예정",
    description: "저희가 현재 개발 중인 자체 서비스.",
    year: "2027 —",
    role: ["저희 자체 서비스"],
    stack: ["작업 중"],
    category: "In Development",
    platform: "미정",
    status: "In Development",
    color: "#b5a0ec",
    lead: "조용히 준비 중입니다.",
    bodyParagraphs: [
      "SayRider는 저희가 현재 개발 중인 다음 자체 서비스입니다. 세부 내용은 공개 시점에 업데이트됩니다.",
    ],
    challenges: [],
    results: [],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
