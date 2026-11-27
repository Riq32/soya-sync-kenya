import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { MotionConfig } from "motion/react";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SoyaSync Kenya | AI Soybean Production, Aggregation & Food-Grade Marketplace",
  description:
    "Empowering Kenyan smallholder farmers with AI agronomy, spatial cluster aggregation, and verified KS EAS 762 human-food off-take contracts.",
};

export const viewport: Viewport = {
  themeColor: "#123D2B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-cream pb-20 font-sans text-charcoal antialiased selection:bg-agri/20 selection:text-forest lg:pb-0">
        <MotionConfig reducedMotion="user">
          <Navbar />
          <main>{children}</main>
          <MobileBottomNav />
        </MotionConfig>
      </body>
    </html>
  );
}
