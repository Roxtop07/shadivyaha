import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import { SITE } from "@/lib/site";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const TITLE = "ShadiVyaha · Wedding RSVPs, Room Allotment & Guest Travel";

export const metadata: Metadata = {
  // Absolute URLs for og:image etc. — WhatsApp and other link previews need them.
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s · ShadiVyaha" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "wedding RSVP",
    "wedding room allotment",
    "wedding guest travel",
    "Indian wedding planning software",
    "destination wedding logistics",
    "WhatsApp RSVP",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: TITLE,
    description: SITE.description,
    url: "/",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SITE.description,
  },
  ...(SITE.googleVerification ? { verification: { google: SITE.googleVerification } } : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1F1003",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${interTight.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`antialiased bg-background text-foreground ${interTight.className}`} suppressHydrationWarning>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
