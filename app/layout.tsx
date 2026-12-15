import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { PlayerBar } from "@/components/player/PlayerBar";
import { LikesProvider } from "@/components/LikesProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSite } from "@/lib/data";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#070609",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://danielmylez.com"),
  title: {
    default: "Daniel Mylez — Gospel Artist",
    template: "%s · Daniel Mylez",
  },
  description:
    "Daniel Mylez is a Nigerian gospel artist based in Lagos. Listen to the music, watch the videos, and enquire about bookings and features.",
  openGraph: {
    title: "Daniel Mylez — Gospel Artist",
    description:
      "Gospel music from Lagos — new singles, videos and booking enquiries.",
    type: "website",
    images: ["/covers/extraordinary.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daniel Mylez — Gospel Artist",
    images: ["/covers/extraordinary.jpg"],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();

  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">
        <PlayerProvider>
          <LikesProvider>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:pb-28">{children}</main>
              <SiteFooter site={site} />
            </div>
            <PlayerBar />
          </LikesProvider>
        </PlayerProvider>
      </body>
    </html>
  );
}
