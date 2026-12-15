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

export const metadata: Metadata = {
  title: "4Locals",
  description: "For locals, by locals",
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
