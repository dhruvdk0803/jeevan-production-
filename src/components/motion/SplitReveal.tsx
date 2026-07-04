"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

type SplitRevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** "scroll" reveals when entering viewport; "load" plays immediately (heroes). */
  mode?: "scroll" | "load";
  delay?: number;
  /** "lines" for paragraphs and long headings, "chars" for short display type. */
  split?: "lines" | "chars";
  stagger?: number;
};

export function SplitReveal({
  children,
  as: Tag = "div",
  className,
  mode = "scroll",
  delay = 0,
  split = "lines",
  stagger,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let splitter: SplitText | null = null;
    const ctx = gsap.context(() => {
      splitter = SplitText.create(el, {
        type: split === "chars" ? "chars,lines" : "lines",
        mask: "lines",
        linesClass: "split-line",
      });
      const targets = split === "chars" ? splitter.chars : splitter.lines;

      gsap.fromTo(
        targets,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: split === "chars" ? 0.9 : 1.1,
          ease: "power4.out",
          delay,
          stagger: stagger ?? (split === "chars" ? 0.022 : 0.09),
          ...(mode === "scroll"
            ? { scrollTrigger: { trigger: el, start: "top 86%" } }
            : {}),
        }
      );
    }, el);

    return () => {
      ctx.revert();
      splitter?.revert();
    };
  }, [mode, delay, split, stagger]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
