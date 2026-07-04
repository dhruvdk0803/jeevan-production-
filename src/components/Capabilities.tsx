"use client";

import { motion } from "framer-motion";
import { SplitReveal } from "./motion/SplitReveal";
import { Reveal } from "./Reveal";

// All nine crafts, set as an editorial type cloud with mixed scale.
const capabilities = [
  ["Media Production", "text-4xl sm:text-6xl"],
  ["Photography", "text-3xl sm:text-5xl italic"],
  ["Videography", "text-4xl sm:text-6xl"],
  ["Content Creation", "text-2xl sm:text-4xl"],
  ["Social Media", "text-3xl sm:text-5xl"],
  ["Marketing Strategy", "text-4xl sm:text-6xl italic"],
  ["Website Design", "text-3xl sm:text-5xl"],
  ["Events & Experiences", "text-4xl sm:text-6xl"],
  ["Community Building", "text-2xl sm:text-4xl italic"],
] as const;

export function Capabilities() {
  return (
    <section className="border-t border-charcoal/10 bg-bone-white py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SplitReveal
          as="h2"
          className="max-w-xl font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
        >
          Everything under one roof.
        </SplitReveal>

        <Reveal
          stagger={0.05}
          className="mt-16 flex max-w-5xl flex-wrap items-baseline gap-x-8 gap-y-6 lg:gap-x-12"
        >
          {capabilities.map(([name, size]) => (
            <motion.span
              key={name}
              whileHover={{ x: 6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className={`cursor-default font-serif leading-none text-charcoal/80 transition-colors duration-300 hover:text-terracotta ${size}`}
            >
              {name}
            </motion.span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
