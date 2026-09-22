import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 pt-28 text-center lg:px-10">
          <Reveal>
            <p className="font-serif text-sm italic text-terracotta">404</p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.08] text-charcoal sm:text-6xl">
              This page wandered off.
            </h1>
            <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-charcoal/65">
              We couldn&apos;t find what you were looking for. Let&apos;s get
              you back to somewhere familiar.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              <Link
                href="/"
                className="rounded-full bg-terracotta px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white transition-transform active:scale-[0.97]"
              >
                Back Home
              </Link>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
              >
                Read the Journal
                <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
              >
                Contact Us
                <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
