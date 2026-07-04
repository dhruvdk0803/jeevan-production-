import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";

/** Next gathering, set as typographic date art. Real event data from jeevanproductions.com. */
export function EventFeature() {
  return (
    <section className="border-t border-charcoal/10 bg-bone-white py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-10">
        <Reveal>
          <p className="font-serif text-[7rem] leading-none text-terracotta sm:text-[9rem]">
            07<span className="text-soft-gold">.</span>12
          </p>
          <p className="mt-4 text-[13px] font-medium uppercase tracking-[0.18em] text-charcoal/60">
            Sunday, July 12, 2026, 2:30 to 4:30 PM
          </p>
          <p className="mt-1 text-[13px] text-charcoal/55">
            The Britannia Tearooms, San Diego
          </p>
        </Reveal>

        <div>
          <SplitReveal
            as="h2"
            className="font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
          >
            Afternoon Tea and meaningful connections.
          </SplitReveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-charcoal/70">
              Traditional tea service, sandwiches, pastries, and guided
              introductions. We&apos;d love to have you join us.
            </p>
            <a
              href="mailto:Team@JeevanProductions.com?subject=Afternoon%20Tea%20RSVP"
              className="group mt-8 inline-flex items-center gap-2 border-b border-terracotta pb-1 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
            >
              Save your seat
              <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                →
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
