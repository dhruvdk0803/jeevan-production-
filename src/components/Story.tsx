import Link from "next/link";
import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";

export function Story() {
  return (
    <section id="about" className="bg-bone-white py-24 lg:py-36">
      <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
        <SplitReveal
          as="blockquote"
          className="font-serif text-3xl leading-snug text-charcoal sm:text-5xl"
        >
          &ldquo;Jeevan means life. The best work, and the best rooms, feel
          alive.&rdquo;
        </SplitReveal>

        <Reveal delay={0.2}>
          <p className="mt-8 text-[13px] font-medium uppercase tracking-[0.18em] text-charcoal/55">
            Jeevan Dhaker, Founder
          </p>
          <Link
            href="/about"
            className="group mt-10 inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-terracotta"
          >
            More about the house
            <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
