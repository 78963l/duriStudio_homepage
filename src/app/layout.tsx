import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://duri.studio"),
  title: {
    default: "Duri Studio — 두리스튜디오",
    template: "%s · Duri Studio",
  },
  description:
    "두리스튜디오는 앱과 웹을 만드는 디지털 스튜디오입니다. 자달(Zadal) 등 자체 서비스를 운영하면서, 브랜드의 디지털 제품을 기획부터 운영까지 함께 만듭니다.",
  applicationName: "Duri Studio",
  authors: [{ name: "Duri Studio" }],
  creator: "Duri Studio",
  publisher: "Duri Studio",
  keywords: [
    "두리스튜디오",
    "Duri Studio",
    "디지털 스튜디오",
    "웹 에이전시",
    "앱 개발 외주",
    "쇼핑몰 제작",
    "Zadal",
    "자달",
    "SayRider",
    "Next.js",
    "React Native",
  ],
  category: "design",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://duri.studio",
    siteName: "Duri Studio",
    title: "Duri Studio — 두리스튜디오",
    description:
      "앱과 웹을 만드는 디지털 스튜디오. 브랜드의 다음 제품을 함께 만듭니다.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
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
        <Navigation />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
