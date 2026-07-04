"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import gsap from "gsap";
import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";
import { workPreviews } from "@/lib/images";

const entries = [
  {
    num: "01",
    title: "Brand Films & Event Coverage",
    line: "The energy of the room, kept.",
  },
  {
    num: "02",
    title: "Photography",
    line: "Golden hour, on purpose.",
  },
  {
    num: "03",
    title: "Web & Identity",
    line: "Websites that feel like hospitality.",
  },
  {
    num: "04",
    title: "Social & Campaigns",
    line: "Curated, consistent, human.",
  },
];

/** Editorial index with a cursor-following photo reveal (desktop, fine pointers only). */
export function WorkIndex() {
  const listRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const list = listRef.current;
    const float = floatRef.current;
    if (!list || !float) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!fine) return;

    const xTo = gsap.quickTo(float, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(float, "y", { duration: 0.5, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = list.getBoundingClientRect();
      xTo(e.clientX - rect.left + 32);
      yTo(e.clientY - rect.top - 110);
    };
    list.addEventListener("pointermove", onMove);
    return () => list.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section id="work" className="bg-bone-white py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SplitReveal
          as="h2"
          className="max-w-2xl font-serif text-4xl leading-tight text-charcoal sm:text-6xl"
        >
          The work we love making.
        </SplitReveal>

        <div ref={listRef} className="relative mt-16">
          {/* Floating preview that trails the cursor */}
          <div
            ref={floatRef}
            aria-hidden
            className={`pointer-events-none absolute left-0 top-0 z-20 hidden w-64 overflow-hidden rounded-2xl shadow-[0_30px_70px_-25px_rgba(34,34,34,0.5)] transition-opacity duration-300 lg:block ${
              active === null ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="relative aspect-[4/3]">
              {workPreviews.map((img, i) => (
                <Image
                  key={img.src}
                  src={img.src}
                  alt=""
                  fill
                  sizes="256px"
                  className={`object-cover transition-opacity duration-300 ${
                    active === i ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>

          <Reveal stagger={0.07} className="flex flex-col">
            {entries.map((entry, i) => (
              <motion.a
                key={entry.num}
                href="/services"
                whileHover="hover"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b border-charcoal/10 py-8 first:border-t sm:grid-cols-[4rem_1fr_1fr_auto]"
              >
                <span className="font-serif text-sm italic text-charcoal/40">
                  {entry.num}
                </span>
                <motion.h3
                  variants={{ hover: { x: 10 } }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="font-serif text-2xl text-charcoal transition-colors duration-300 group-hover:text-terracotta sm:text-4xl"
                >
                  {entry.title}
                </motion.h3>
                <p className="hidden text-sm text-charcoal/55 sm:block">
                  {entry.line}
                </p>
                <motion.span
                  variants={{ hover: { x: 5, y: -5, rotate: 0 } }}
                  initial={{ rotate: 45 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="text-charcoal/40 transition-colors group-hover:text-terracotta"
                >
                  <ArrowUpRight size={26} weight="light" />
                </motion.span>
              </motion.a>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
