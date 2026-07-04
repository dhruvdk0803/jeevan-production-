"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const pillars = [
  {
    num: "01",
    kicker: "Stories",
    name: "Media",
    copy: "Photography, videography, and content that capture your brand's story, services, and personality.",
    items: ["Photography", "Videography", "Content Creation"],
    panel: "bg-terracotta text-bone-white",
    ghost: "text-bone-white/12",
    chip: "border-bone-white/30 text-bone-white/90",
  },
  {
    num: "02",
    kicker: "Brands",
    name: "Marketing",
    copy: "Strategy, websites, social, ads, email, and design. A brand presence built with intention.",
    items: ["Strategy", "Website Design", "Social Media", "Graphic Design"],
    panel: "bg-sage text-charcoal",
    ghost: "text-charcoal/10",
    chip: "border-charcoal/25 text-charcoal/80",
  },
  {
    num: "03",
    kicker: "Experiences",
    name: "Events",
    copy: "Gatherings people remember. Logistics, coordination, design, and execution, end to end.",
    items: ["Social Hours", "Activations", "Coordination", "Event Marketing"],
    panel: "bg-charcoal text-bone-white",
    ghost: "text-bone-white/8",
    chip: "border-bone-white/25 text-bone-white/85",
  },
];

/**
 * The page's color-block story: vertical scroll pins and pans horizontally
 * through the three disciplines. Stacks vertically below lg and under reduced motion.
 */
export function PillarsPan() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrap.current || !track.current) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const distance = track.current!.scrollWidth - window.innerWidth;
        gsap.to(track.current, {
          x: -distance,
          ease: "none",
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => `+=${distance}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={wrap} id="services" className="relative overflow-hidden">
      <div
        ref={track}
        className="flex flex-col lg:h-[100dvh] lg:w-max lg:flex-row"
      >
        {pillars.map((pillar) => (
          <article
            key={pillar.name}
            className={`relative flex min-h-[88dvh] w-full flex-col justify-center overflow-hidden px-6 py-20 lg:h-full lg:w-screen lg:px-24 ${pillar.panel}`}
          >
            <span
              aria-hidden
              className={`pointer-events-none absolute -right-6 bottom-0 select-none font-serif text-[38vh] leading-none ${pillar.ghost}`}
            >
              {pillar.num}
            </span>

            <div className="relative max-w-xl">
              <p className="font-serif text-lg italic opacity-75">
                {pillar.kicker}
              </p>
              <h3 className="mt-2 font-serif text-6xl sm:text-7xl lg:text-8xl">
                {pillar.name}
              </h3>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed opacity-85">
                {pillar.copy}
              </p>
              <div className="mt-9 flex flex-wrap gap-2.5">
                {pillar.items.map((item) => (
                  <span
                    key={item}
                    className={`rounded-full border px-4 py-1.5 text-[12px] font-medium ${pillar.chip}`}
                  >
                    {item}
                  </span>
                ))}
              </div>
              <Link
                href="/services"
                className="group mt-10 inline-block text-[13px] font-medium uppercase tracking-[0.14em] opacity-80 transition-opacity hover:opacity-100"
              >
                Explore {pillar.name}
                <span className="ml-2 inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
