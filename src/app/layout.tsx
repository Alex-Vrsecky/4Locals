import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import DisableZoom from "@/components/DisableZoom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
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

export const metadata: Metadata = {
  // Full site address, so Facebook gets an absolute link to the share image.
  // On Vercel this falls back to the production domain automatically.
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  title: "4Locals",
  description,
  openGraph: {
    title: "4Locals | Made by locals",
    description,
    siteName: "4Locals",
    locale: "en_AU",
    type: "website",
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
