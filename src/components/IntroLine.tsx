import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";

/** Asymmetric editorial statement directly under the hero. */
export function IntroLine() {
  return (
    <section className="bg-bone-white py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SplitReveal
          as="h2"
          className="font-serif text-4xl leading-[1.15] text-charcoal sm:text-6xl"
        >
          California-born.
        </SplitReveal>
        <SplitReveal
          as="h2"
          delay={0.08}
          className="font-serif text-4xl leading-[1.15] text-charcoal sm:text-6xl lg:pl-[14vw]"
        >
          People-first.
        </SplitReveal>
        <SplitReveal
          as="h2"
          delay={0.16}
          className="font-serif text-4xl italic leading-[1.2] text-terracotta sm:text-6xl lg:pl-[28vw]"
        >
          Detail-obsessed.
        </SplitReveal>

        <Reveal delay={0.25} className="mt-14 lg:ml-auto lg:max-w-md">
          <p className="text-[15px] leading-relaxed text-charcoal/70">
            For businesses, organizations, venues, and communities that value
            meaningful experiences and exceptional presentation.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
