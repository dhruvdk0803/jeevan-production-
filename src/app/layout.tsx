import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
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

export const metadata: Metadata = {
  title: {
    default:
      "Jeevan Productions | Media, Marketing & Events | San Diego, LA, Kansas City",
    template: "%s",
  },
  description:
    "Jeevan Productions is a creative house for media, marketing, and events in San Diego, Los Angeles, and Kansas City. Photography, videography, marketing strategy, web design, and unforgettable experiences.",
  keywords: [
    "creative agency San Diego",
    "media production",
    "event production",
    "marketing agency",
    "photography",
    "videography",
    "Jeevan Productions",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bone-white text-charcoal">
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
