import type { Project } from "@/lib/projects";

const SITE_URL = "https://duri.studio";
const SITE_NAME = "Duri Studio";
const SITE_NAME_KO = "두리스튜디오";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: SITE_NAME_KO,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo-ds.png`,
      width: 60,
      height: 40,
    },
    image: `${SITE_URL}/opengraph-image.png`,
    description:
      "서울 기반 디지털 스튜디오. 자체 서비스(자달)를 운영하면서, 브랜드의 앱·웹 제품을 기획·디자인·개발·운영까지 하나의 톤으로 만듭니다.",
    foundingLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressCountry: "KR",
        addressLocality: "Seoul",
      },
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "KR",
      addressLocality: "Seoul",
      addressRegion: "Seoul",
    },
    email: "zadal.official@gmail.com",
    contactPoint: {
      "@type": "ContactPoint",
      email: "zadal.official@gmail.com",
      contactType: "customer support",
      areaServed: "KR",
      availableLanguage: ["Korean", "English"],
    },
    knowsAbout: [
      "Product design",
      "Web development",
      "Mobile app development",
      "Next.js",
      "React Native",
      "AI integration",
      "E-commerce platform",
    ],
    owns: [
      {
        "@type": "WebSite",
        name: "Zadal",
        alternateName: "자달",
        url: "https://zadal.co.kr",
        description: "자취생을 위한 생활용품 큐레이션 쇼핑 플랫폼",
      },
    ],
  };
  return <JsonLd data={data} />;
}

export function WebSiteJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: SITE_NAME_KO,
    inLanguage: "ko-KR",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
  return <JsonLd data={data} />;
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
  return <JsonLd data={data} />;
}

export function ProjectJsonLd({ project }: { project: Project }) {
  const projectUrl = `${SITE_URL}/work/${project.slug}`;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${projectUrl}#project`,
    name: project.name,
    headline: project.tagline,
    description: project.description,
    url: projectUrl,
    inLanguage: "ko-KR",
    creator: { "@id": `${SITE_URL}/#organization` },
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: project.category,
    keywords: [project.name, project.category, ...project.stack].join(", "),
    dateCreated: project.year,
    isAccessibleForFree: true,
  };
  if (project.heroImage) {
    data.image = `${SITE_URL}${project.heroImage}`;
  }
  if (project.link) {
    data.sameAs = [project.link];
  }
  return <JsonLd data={data} />;
}

export function ContactPageJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/contact#page`,
    url: `${SITE_URL}/contact`,
    name: "프로젝트 문의 — Duri Studio",
    inLanguage: "ko-KR",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  };
  return <JsonLd data={data} />;
}
