import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WakeBanner from "@/components/WakeBanner";
import { SITE_URL } from "@/lib/server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Buildemics Student Directory", template: "%s | Buildemics Student Directory" },
  description:
    "A public directory of school students doing real research with PhD mentors at Buildemics. Browse their research, projects and skills.",
  openGraph: { siteName: "Buildemics Student Directory", type: "website" },
  twitter: { card: "summary_large_image" },
  alternates: {
    canonical: "/",
    types: { "text/plain": "llms.txt"},
  }
};

export const viewport: Viewport = { themeColor: "#F1F5F6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <SiteFooter />
        <WakeBanner />
      </body>
    </html>
  );
}
