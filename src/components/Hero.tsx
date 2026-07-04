"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MeshGradient } from "./MeshGradient";
import { Magnetic } from "./motion/Magnetic";
import { hasPreloaded } from "./motion/Preloader";

gsap.registerPlugin(ScrollTrigger);

const WORDS = ["stories", "brands", "experiences"];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // first word stays visible, everything static

    const delay = hasPreloaded() ? 0.2 : 1.6;

    const ctx = gsap.context(() => {
      const wordEls = gsap.utils.toArray<HTMLElement>("[data-word]");
      // words 2..n start hidden below their mask
      wordEls.forEach((w, i) => {
        gsap.set(w.querySelectorAll("span"), { yPercent: i === 0 ? 120 : 130 });
        gsap.set(w, { visibility: "visible" });
      });

      // Entrance choreography
      const intro = gsap.timeline({ delay });
      intro
        .fromTo(
          ".hero-line span",
          { yPercent: 120 },
          { yPercent: 0, duration: 1.05, stagger: 0.03, ease: "power4.out" }
        )
        .to(
          wordEls[0].querySelectorAll("span"),
          { yPercent: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" },
          "-=0.75"
        )
        .fromTo(
          ".hero-meta",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" },
          "-=0.5"
        );

      // Endless word rotation
      const loop = gsap.timeline({ repeat: -1, delay: delay + 2.6 });
      wordEls.forEach((word, i) => {
        const next = wordEls[(i + 1) % wordEls.length];
        loop
          .to(word.querySelectorAll("span"), {
            yPercent: -130,
            duration: 0.55,
            stagger: 0.03,
            ease: "power3.in",
          })
          .fromTo(
            next.querySelectorAll("span"),
            { yPercent: 130 },
            { yPercent: 0, duration: 0.75, stagger: 0.035, ease: "power4.out" },
            "-=0.25"
          )
          .to({}, { duration: 2.1 });
      });

      // Ring rotates forever, slowly
      gsap.to(".hero-ring", {
        rotate: 360,
        duration: 28,
        ease: "none",
        repeat: -1,
      });

      // Type drifts up as the hero leaves
      gsap.to(".hero-stage", {
        yPercent: -10,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative min-h-[100dvh] overflow-hidden bg-bone-white"
    >
      <MeshGradient />

      <div className="hero-stage relative z-10 mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-center px-6 pb-28 pt-24 lg:px-10">
        <p className="hero-meta text-[11px] font-medium uppercase tracking-[0.26em] text-charcoal/60 opacity-0">
          Jeevan Productions, a creative house
        </p>

        <h1 className="mt-6 font-serif tracking-tight text-charcoal">
          <span className="hero-line block overflow-hidden text-[15vw] leading-[1.02] sm:text-[11.5vw] lg:text-[9rem]">
            {"We make".split("").map((c, i) => (
              <span key={i} className="inline-block whitespace-pre">
                {c}
              </span>
            ))}
          </span>
          <span className="relative block h-[1.25em] overflow-hidden text-[15vw] leading-[1.08] sm:text-[11.5vw] lg:text-[9rem]">
            {WORDS.map((word, wi) => (
              <span
                key={word}
                data-word
                className={`absolute left-0 top-0 italic text-terracotta ${
                  wi === 0 ? "" : "invisible"
                }`}
              >
                {word.split("").map((c, ci) => (
                  <span key={ci} className="inline-block">
                    {c}
                  </span>
                ))}
                <span className="inline-block text-charcoal">.</span>
              </span>
            ))}
          </span>
        </h1>

        <div className="mt-12 flex flex-col gap-9 sm:flex-row sm:items-end sm:justify-between">
          <p className="hero-meta max-w-xs text-[15px] leading-relaxed text-charcoal/70 opacity-0">
            Media, marketing, and events that bring people together. San
            Diego, Los Angeles, Kansas City.
          </p>

          <div className="hero-meta flex items-center gap-8 opacity-0">
            <Magnetic>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-terracotta px-9 py-4 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white transition-transform active:scale-[0.97]"
              >
                Start a Project
              </Link>
            </Magnetic>
            <a
              href="#work"
              className="group text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal/70 transition-colors hover:text-terracotta"
            >
              See the work
              <span className="ml-2 inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                →
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Rotating circular badge */}
      <div className="pointer-events-none absolute bottom-10 right-8 z-10 hidden h-28 w-28 lg:block">
        <svg viewBox="0 0 100 100" className="hero-ring h-full w-full">
          <defs>
            <path
              id="ringPath"
              d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
            />
          </defs>
          <text className="fill-charcoal/60 text-[8.2px] uppercase tracking-[0.32em]">
            <textPath href="#ringPath">
              Media · Marketing · Events · Jeevan ·
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-serif text-lg text-terracotta">
          JP
        </span>
      </div>
    </section>
  );
}
