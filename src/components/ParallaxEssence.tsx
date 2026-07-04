"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitReveal } from "./motion/SplitReveal";
import { essenceBand } from "@/lib/images";

gsap.registerPlugin(ScrollTrigger);

/** Full-bleed golden-hour band with scrub parallax, carrying the brand essence lines. */
export function ParallaxEssence() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".essence-img",
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[85dvh] items-center overflow-hidden"
    >
      <div className="essence-img absolute inset-[-14%_0]">
        <Image
          src={essenceBand.src}
          alt={essenceBand.alt}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-charcoal/45" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-28 lg:px-10">
        <SplitReveal
          as="p"
          className="font-serif text-3xl leading-snug text-bone-white sm:text-5xl"
        >
          Luxury, without being pretentious.
        </SplitReveal>
        <SplitReveal
          as="p"
          delay={0.1}
          className="mt-3 font-serif text-3xl leading-snug text-bone-white sm:text-5xl lg:pl-[10vw]"
        >
          Professional, without feeling corporate.
        </SplitReveal>
        <SplitReveal
          as="p"
          delay={0.2}
          className="mt-3 font-serif text-3xl italic leading-snug text-soft-gold sm:text-5xl lg:pl-[20vw]"
        >
          Creative, without feeling chaotic.
        </SplitReveal>
      </div>
    </section>
  );
}
