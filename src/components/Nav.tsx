"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Drawer } from "vaul";
import { List, X } from "@phosphor-icons/react/dist/ssr";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mark } from "./Logo";

gsap.registerPlugin(ScrollTrigger);

const links = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/impact", label: "Impact" },
  { href: "/blog", label: "Journal" },
  { href: "/careers", label: "Careers" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Home opens on a dark video hero: use light type until the bar turns solid.
  const light = usePathname() === "/" && !scrolled;

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 40,
      end: "max",
      onUpdate: (self) => setScrolled(self.scroll() > 40),
      onToggle: (self) => setScrolled(self.isActive),
    });
    return () => trigger.kill();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-charcoal/10 bg-bone-white/85 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          <Mark tone={light ? "light" : "dark"} className={light ? "text-bone-white" : ""} />
          <span
            className={`font-serif text-[13px] tracking-[0.12em] transition-colors duration-500 sm:text-sm sm:tracking-[0.14em] ${
              light ? "text-bone-white" : "text-charcoal"
            }`}
          >
            JEEVAN PRODUCTIONS
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`group relative text-[12.5px] font-medium uppercase tracking-[0.12em] transition-colors duration-500 ${
                light ? "text-bone-white" : "text-charcoal"
              }`}
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-terracotta transition-all duration-300 ease-out group-hover:w-full" />
            </Link>
          ))}
          <motion.span
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
          >
            <Link
              href="/contact"
              className="rounded-full bg-terracotta px-5 py-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-bone-white"
            >
              Start a Project
            </Link>
          </motion.span>
        </nav>

        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className={`transition-colors duration-500 lg:hidden ${
            light ? "text-bone-white" : "text-charcoal"
          }`}
        >
          <List size={24} weight="light" />
        </button>
      </div>

      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-[1px]" />
          <Drawer.Content
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl bg-bone-white px-6 pb-10 pt-4 outline-none"
          >
            <Drawer.Title className="sr-only">Menu</Drawer.Title>
            <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-charcoal/15" />
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-6 top-6 text-charcoal/60"
            >
              <X size={20} weight="light" />
            </button>

            <nav className="mt-4 flex flex-col">
              {[{ href: "/", label: "Home" }, ...links, { href: "/contact", label: "Contact" }].map(
                (l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="border-b border-charcoal/10 py-4 font-serif text-2xl text-charcoal"
                  >
                    {l.label}
                  </Link>
                )
              )}
            </nav>

            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-8 rounded-full bg-terracotta py-3.5 text-center text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white active:scale-[0.98]"
            >
              Start a Project
            </Link>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </header>
  );
}
