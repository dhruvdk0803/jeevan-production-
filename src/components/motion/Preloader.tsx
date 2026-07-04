"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const KEY = "jp-preloaded";

export function hasPreloaded() {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
}

/** Once-per-session brand curtain: letters rise, line draws, curtain lifts. */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hasPreloaded() || reduce) {
      setDone(true);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      return;
    }

    document.documentElement.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = "";
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          setDone(true);
        },
      });
      tl.fromTo(
        ".pre-char",
        { yPercent: 120 },
        { yPercent: 0, duration: 0.7, stagger: 0.045, ease: "power4.out" }
      )
        .fromTo(
          ".pre-line",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.6, ease: "power2.inOut" },
          "-=0.25"
        )
        .to(el, {
          yPercent: -100,
          duration: 0.8,
          ease: "power4.inOut",
          delay: 0.15,
        });
    }, el);

    return () => {
      document.documentElement.style.overflow = "";
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-bone-white"
    >
      <p className="flex overflow-hidden font-serif text-2xl tracking-[0.3em] text-charcoal sm:text-3xl">
        {"JEEVAN".split("").map((char, i) => (
          <span key={i} className="pre-char inline-block">
            {char}
          </span>
        ))}
      </p>
      <div className="pre-line mt-5 h-px w-40 origin-left bg-terracotta" />
    </div>
  );
}
