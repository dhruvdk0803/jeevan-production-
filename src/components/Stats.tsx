"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Medal,
  MapTrifold,
  Stack,
} from "@phosphor-icons/react/dist/ssr";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const stats = [
  {
    icon: Medal,
    value: 50,
    suffix: "+",
    label: "Years of combined experience",
    box: "bg-terracotta/12 text-terracotta",
  },
  {
    icon: MapTrifold,
    value: 3,
    suffix: "",
    label: "Cities: San Diego, LA, Kansas City",
    box: "bg-sage/25 text-charcoal",
  },
  {
    icon: Stack,
    value: 3,
    suffix: "",
    label: "Disciplines under one roof",
    box: "bg-soft-gold/20 text-charcoal",
  },
];

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".stat-num").forEach((num) => {
        const target = Number(num.dataset.to || 0);
        if (reduce) {
          num.textContent = String(target);
          return;
        }
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 1.6,
          ease: "power3.out",
          snap: { v: 1 },
          scrollTrigger: { trigger: num, start: "top 88%", once: true },
          onUpdate: () => {
            num.textContent = String(Math.round(counter.v));
          },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="border-y border-charcoal/10 bg-bone-white">
      <div
        ref={ref}
        className="mx-auto grid max-w-7xl divide-y divide-charcoal/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-5 py-10 sm:px-8 sm:first:pl-0 sm:last:pr-0"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.box}`}
              >
                <Icon size={24} weight="light" />
              </div>
              <div>
                <p className="font-serif text-4xl text-charcoal">
                  <span className="stat-num" data-to={stat.value}>
                    0
                  </span>
                  {stat.suffix}
                </p>
                <p className="mt-1 text-[13px] font-medium text-charcoal/60">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
