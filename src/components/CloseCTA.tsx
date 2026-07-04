import Link from "next/link";
import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";
import { Magnetic } from "./motion/Magnetic";

/** Dark endcap opener: impact philosophy plus the single project CTA. Flows into the footer. */
export function CloseCTA() {
  return (
    <section className="bg-charcoal pb-16 pt-24 text-bone-white lg:pb-24 lg:pt-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <p className="max-w-xl font-serif text-xl italic leading-snug text-soft-gold sm:text-2xl">
            &ldquo;Business should leave a community better than it found
            it.&rdquo;
          </p>
        </Reveal>

        <SplitReveal
          as="h2"
          className="mt-14 max-w-4xl font-serif text-5xl leading-[1.08] sm:text-7xl"
        >
          Let&apos;s build something memorable.
        </SplitReveal>

        <Reveal delay={0.15} className="mt-12 flex flex-wrap items-center gap-8">
          <Magnetic>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full bg-terracotta px-10 py-5 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white transition-transform active:scale-[0.97]"
            >
              Start a Project
            </Link>
          </Magnetic>
          <Link
            href="/impact"
            className="group text-[13px] font-medium uppercase tracking-[0.16em] text-bone-white/70 transition-colors hover:text-soft-gold"
          >
            See our impact
            <span className="ml-2 inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
