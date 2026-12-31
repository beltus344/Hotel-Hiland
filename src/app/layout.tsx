
import { Suspense } from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import PublicChrome from "@/components/layout/PublicChrome";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

// Heading Font: Cormorant Garamond
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Body Font: Manrope
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Static Website Metadata
export const metadata: Metadata = {
  title: {
    default: "Hotel Hiland | Premium Hotel Experience",
    template: "%s | Hotel Hiland",
  },
  description:
    "Experience comfort, elegance and exceptional hospitality at Hotel Hiland.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

// Root Layout
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <Script id="hiland-theme-init" strategy="beforeInteractive">
          {`try { document.documentElement.classList.toggle("dark", localStorage.getItem("hiland-theme") === "dark"); } catch { document.documentElement.classList.remove("dark"); }`}
        </Script>
      </head>
      <body className="pb-16 md:pb-0">

        <Suspense fallback={null}>
          <PublicChrome part="header" />
        </Suspense>

        {children}

        <Suspense fallback={null}>
          <PublicChrome part="footer" />
        </Suspense>

        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      </body>
    </html>
  );
}
