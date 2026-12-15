import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import DisableZoom from "@/components/DisableZoom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { SHARE_IMAGES } from "@/lib/share";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Find independent grocers, butchers, bakers and farms near you. Keep your money local.";

/**
 * The site's full address, so Facebook gets an absolute link to the share
 * image. Uses SITE_URL if set, otherwise the address the hosting provider
 * gives the build. Without either, Facebook can't load the image.
 */
function siteUrl(): URL | undefined {
  const env = process.env;
  const candidates = [
    env.SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,
    env.URL, // Netlify
    env.RENDER_EXTERNAL_URL, // Render
    env.RAILWAY_PUBLIC_DOMAIN && `https://${env.RAILWAY_PUBLIC_DOMAIN}`, // Railway
    env.CF_PAGES_URL, // Cloudflare Pages
    env.VERCEL_URL && `https://${env.VERCEL_URL}`, // Vercel previews
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate);
    } catch {
      // Ignore malformed values and try the next one.
    }
  }
  return undefined;
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: "4Locals",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "4Locals | Made by locals",
    description,
    siteName: "4Locals",
    locale: "en_AU",
    type: "website",
    images: SHARE_IMAGES,
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGES[0]],
  },
};

// Stop pinch and double-tap zoom on mobile.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // Browser extensions add attributes here before React loads.
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <DisableZoom />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
