import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Big_Shoulders, Instrument_Serif, JetBrains_Mono, Outfit } from "next/font/google";

import "./globals.css";
import ClientLayout from "./ClientLayout";
import { BASE_URL, LINKS } from "@/constants/links";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const bigShoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-big-shoulders", axes: ["opsz"] });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

const DESCRIPTION =
  "Arnold Kevin Desouza is a data engineer and analyst in Vancouver, BC, building pipelines, forecasts and dashboards that finance teams actually use.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#05070f",
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: "Arnold Kevin Desouza · Data Engineer + Analyst", template: "%s · Arnold Kevin Desouza" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "Arnold Kevin Desouza",
    title: "Arnold Kevin Desouza · Data Engineer + Analyst",
    description: DESCRIPTION,
    images: [{ url: "/assets/hero/hero.jpg", width: 2720, height: 1536, alt: "Arnold Kevin Desouza on a beach at sunset" }],
  },
  twitter: { card: "summary_large_image" },
};

const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Arnold Kevin Desouza",
  jobTitle: "Data Engineer + Analyst",
  url: BASE_URL,
  image: `${BASE_URL}/assets/hero/hero.jpg`,
  address: { "@type": "PostalAddress", addressLocality: "Vancouver", addressRegion: "BC", addressCountry: "CA" },
  alumniOf: ["Langara College", "Chandigarh Group of Colleges"],
  sameAs: [LINKS.linkedin],
  knowsAbout: ["Data engineering", "Power BI", "Databricks", "Snowflake", "Azure", "Forecasting", "SQL", "Python"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`overflow-x-clip ${outfit.variable} ${bigShoulders.variable} ${instrument.variable} ${jetbrains.variable}`}>
      <head>
        <Script id="scroll-init" strategy="beforeInteractive">
          {`(() => {
            if ("scrollRestoration" in history) history.scrollRestoration = "manual";
            if (!location.hash) window.scrollTo(0, 0);
          })();`}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,1..1000&family=Plaster&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Arnold Desouza" />
        <link rel="manifest" href="/site.webmanifest" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }} />
      </head>
      <body className="min-h-dvh overflow-x-clip font-sans antialiased">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
