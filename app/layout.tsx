import type { Metadata } from "next";
import { Header, Footer } from "@/components/site";
import { ScrollMotion } from "@/components/motion";
import { site } from "@/lib/content";
import "lenis/dist/lenis.css";
import "./globals.css";

const publicOrigin = process.env.SITE_URL;

export const metadata: Metadata = {
  ...(publicOrigin ? { metadataBase: new URL(publicOrigin) } : {}),
  title: { default: "BoltHandoff — Fastening sequence review", template: "%s · BoltHandoff" },
  description: site.description,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website", siteName: "BoltHandoff", title: "BoltHandoff — Fastening sequence review",
    description: site.description,
    ...(publicOrigin ? { images: [{ url: "/art/fixture.jpg", width: 1536, height: 1024, alt: "Machined fastening fixture with six positions" }] } : {}),
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <head><link rel="preload" href="/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head>
    <body><Header /><ScrollMotion /><main id="content" tabIndex={-1}>{children}</main><Footer /></body>
  </html>;
}
