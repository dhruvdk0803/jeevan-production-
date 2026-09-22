import type { Metadata, Viewport } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteSettings } from "@/lib/cms/queries";
import { SITE_URL } from "@/lib/seo";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const defaultImage = settings.default_og_image_url ?? undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: settings.default_title,
      template: `%s | ${settings.site_name}`,
    },
    description: settings.default_description,
    keywords: settings.keywords,
    applicationName: settings.site_name,
    authors: [{ name: settings.site_name, url: SITE_URL }],
    creator: settings.site_name,
    publisher: settings.site_name,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: SITE_URL,
      types: {
        "application/rss+xml": [{ url: "/rss.xml", title: `${settings.site_name} Journal` }],
      },
    },
    openGraph: {
      type: "website",
      url: SITE_URL,
      siteName: settings.site_name,
      title: settings.default_title,
      description: settings.default_description,
      locale: "en_US",
      ...(defaultImage
        ? { images: [{ url: defaultImage, width: 1200, height: 630, alt: settings.site_name }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: settings.default_title,
      description: settings.default_description,
      ...(defaultImage ? { images: [defaultImage] } : {}),
      ...(settings.twitter_handle ? { site: settings.twitter_handle } : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    ...(settings.google_site_verification
      ? { verification: { google: settings.google_site_verification } }
      : {}),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ec" },
    { media: "(prefers-color-scheme: dark)", color: "#222222" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bone-white text-charcoal">
        <JsonLd data={organizationJsonLd(settings)} />
        <JsonLd data={websiteJsonLd(settings)} />
        <SmoothScroll />
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "var(--charcoal)",
              color: "var(--bone-white)",
              border: "1px solid var(--terracotta)",
              fontFamily: "var(--font-montserrat)",
            },
          }}
        />
      </body>
    </html>
  );
}
