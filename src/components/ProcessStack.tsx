"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitReveal } from "./motion/SplitReveal";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    num: "01",
    verb: "Listen",
    copy: "We start with your story, your audience, and what a win actually looks like. No deck, just a real conversation.",
    tint: "bg-sage/25",
  },
  {
    num: "02",
    verb: "Craft",
    copy: "Strategy, design, and production, shaped with intention. You talk to the people doing the work the whole way through.",
    tint: "bg-soft-gold/25",
  },
  {
    num: "03",
    verb: "Deliver",
    copy: "On time, polished, and measured against the goal we set together. Then we raise a glass.",
    tint: "bg-terracotta/20",
  },
];

/** Sticky-stack: each step pins while the next slides over it. */
export function ProcessStack() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.to(card.firstElementChild, {
          scale: 0.93,
          opacity: 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: cards[i + 1],
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="bg-bone-white pb-24 lg:pb-36">
      <div className="mx-auto max-w-7xl px-6 pb-4 pt-24 lg:px-10 lg:pt-36">
        <SplitReveal
          as="h2"
          className="max-w-xl font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
        >
          How a project moves.
        </SplitReveal>
      </div>

      <div className="relative">
        {steps.map((step) => (
          <div
            key={step.num}
            className="stack-card sticky top-0 flex min-h-[92dvh] items-center"
          >
            <div
              className={`mx-auto flex min-h-[72dvh] w-[calc(100%-3rem)] max-w-6xl flex-col justify-between rounded-3xl border border-charcoal/10 ${step.tint} p-8 backdrop-blur-sm sm:p-14`}
            >
              <span className="font-serif text-sm italic text-charcoal/50">
                {step.num}
              </span>
              <div>
                <h3 className="font-serif text-6xl text-charcoal sm:text-8xl">
                  {step.verb}
                  <span className="text-terracotta">.</span>
                </h3>
                <p className="mt-8 max-w-md text-[15px] leading-relaxed text-charcoal/75">
                  {step.copy}
                </p>
              </div>
              <div />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
