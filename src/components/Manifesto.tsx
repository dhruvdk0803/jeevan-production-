"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SENTENCE =
  "We create content, experiences, and connections that bring people together.";

/** Pinned manifesto: the brand sentence fills in word by word as you scroll through it. */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(".m-word", { opacity: 1 });
        return;
      }
      gsap.to(".m-word", {
        opacity: 1,
        stagger: 0.4,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=140%",
          pin: true,
          scrub: 0.6,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="flex min-h-[100dvh] items-center bg-bone-white"
    >
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <p className="font-serif text-4xl leading-[1.25] text-charcoal sm:text-5xl lg:text-6xl">
          {SENTENCE.split(" ").map((word, i) => (
            <span key={i}>
              <span className="m-word">{word}</span>{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
