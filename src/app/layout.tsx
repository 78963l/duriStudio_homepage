import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/JsonLd";

const SITE_URL = "https://duri.studio";
const SITE_NAME = "Duri Studio";
const DEFAULT_TITLE = "Duri Studio — 두리스튜디오";
const DEFAULT_DESCRIPTION =
  "두리스튜디오는 서울 기반 디지털 스튜디오입니다. 자달(Zadal) 같은 자체 서비스를 직접 만들고 운영해온 경험을 바탕으로, 브랜드의 앱·웹 제품을 기획·디자인·개발·운영까지 하나의 톤으로 만듭니다.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s · Duri Studio",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  keywords: [
    "두리스튜디오",
    "Duri Studio",
    "디지털 스튜디오",
    "서울 디자인 스튜디오",
    "앱 개발 스튜디오",
    "웹 에이전시",
    "React Native 앱 개발",
    "Next.js 웹사이트 제작",
    "쇼핑몰 제작",
    "브랜드 사이트 제작",
    "프로덕트 디자인",
    "AI 제품 개발",
    "Zadal",
    "자달",
    "SayRider",
  ],
  category: "design",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Duri Studio — 앱과 웹, 처음부터 끝까지.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
    languages: {
      "ko-KR": "/",
      "x-default": "/",
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  other: {
    "geo.region": "KR-11",
    "geo.placename": "Seoul",
    "geo.position": "37.5665;126.9780",
    ICBM: "37.5665, 126.9780",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e0a18",
  colorScheme: "dark",
};

const fontLoaderScript = `
(function() {
  var html = document.documentElement;
  if (!('fonts' in document)) return;
  html.classList.add('fonts-loading');
  var done = false;
  var reveal = function() {
    if (done) return;
    done = true;
    html.classList.remove('fonts-loading');
    html.classList.add('fonts-loaded');
  };
  document.fonts.load('1em omyu_pretty').then(reveal, reveal);
  setTimeout(reveal, 2500);
})();
`.trim();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/omyu_pretty.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: fontLoaderScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          본문으로 건너뛰기
        </a>
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <Navigation />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
