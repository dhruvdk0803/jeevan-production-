"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "@phosphor-icons/react";
import { Magnetic } from "./motion/Magnetic";
import { hasPreloaded } from "./motion/Preloader";

gsap.registerPlugin(ScrollTrigger);

const WORDS = ["stories", "brands", "experiences"];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Mirrors the <video> element's own play/pause events.
  const [playing, setPlaying] = useState(true);

  // Respect reduced motion: hold on the poster frame instead of autoplaying.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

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

      // Video settles back slightly as the hero leaves
      gsap.to(".hero-video", {
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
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
      className="relative min-h-[100dvh] overflow-hidden bg-charcoal"
    >
      <video
        ref={videoRef}
        className="hero-video absolute inset-0 h-full w-full origin-center object-cover"
        poster="/video/hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src="/video/hero-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/hero-1080.mp4" type="video/mp4" />
      </video>
      {/* Warm scrim keeps the type legible over any frame */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(34,34,34,0.82)_0%,rgba(34,34,34,0.35)_45%,rgba(34,34,34,0.45)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_60%,rgba(194,110,74,0.22),transparent_60%)] mix-blend-multiply"
      />

      <div className="hero-stage relative z-10 mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-center px-6 pb-28 pt-24 lg:px-10">
        <p className="hero-meta text-[11px] font-medium uppercase tracking-[0.26em] text-bone-white/75 opacity-0">
          Jeevan Productions, a creative house
        </p>

        <h1 className="mt-6 font-serif tracking-tight text-bone-white">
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
                className={`absolute left-0 top-0 italic text-[#e08a63] ${
                  wi === 0 ? "" : "invisible"
                }`}
              >
                {word.split("").map((c, ci) => (
                  <span key={ci} className="inline-block">
                    {c}
                  </span>
                ))}
                <span className="inline-block text-bone-white">.</span>
              </span>
            ))}
          </span>
        </h1>

        <div className="mt-12 flex flex-col gap-9 sm:flex-row sm:items-end sm:justify-between">
          <p className="hero-meta max-w-xs text-[15px] leading-relaxed text-bone-white/80 opacity-0">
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
              className="group text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white/85 transition-colors hover:text-[#e08a63]"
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
          <text className="fill-bone-white/70 text-[8.2px] uppercase tracking-[0.32em]">
            <textPath href="#ringPath">
              Media · Marketing · Events · Jeevan Productions ·
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-serif text-lg text-bone-white">
          JP
        </span>
      </div>

      <button
        type="button"
        onClick={togglePlayback}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute bottom-8 left-6 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-bone-white/30 text-bone-white/80 backdrop-blur-sm transition-colors hover:border-bone-white/70 hover:text-bone-white lg:left-10"
      >
        {playing ? <Pause size={14} weight="fill" /> : <Play size={14} weight="fill" />}
      </button>
    </section>
  );
}
