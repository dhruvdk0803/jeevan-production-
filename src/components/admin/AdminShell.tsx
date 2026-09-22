"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowSquareOut,
  Gauge,
  GearSix,
  List,
  MagnifyingGlass,
  NotePencil,
  SignOut,
  X,
} from "@phosphor-icons/react";
import { Mark } from "@/components/Logo";
import { logoutAction } from "@/lib/cms/admin/auth-actions";
import { cx } from "./ui";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: Gauge, exact: true },
  { href: "/admin/posts", label: "Posts", icon: NotePencil },
  { href: "/admin/seo", label: "Page SEO", icon: MagnifyingGlass },
  { href: "/admin/settings", label: "Settings", icon: GearSix },
];

function SidebarContent({
  email,
  pathname,
  onNavigate,
}: {
  email: string;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex items-center gap-3 px-6 pb-8 pt-7 text-bone-white"
      >
        <Mark tone="light" />
        <span className="leading-tight">
          <span className="block font-serif text-[13px] tracking-[0.14em]">JEEVAN</span>
          <span className="block text-[10.5px] font-medium uppercase tracking-[0.22em] text-bone-white/50">
            Studio admin
          </span>
        </span>
      </Link>

      <nav aria-label="Admin" className="flex flex-col gap-1 px-3">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta",
                active
                  ? "bg-bone-white/[0.09] text-bone-white"
                  : "text-bone-white/60 hover:bg-bone-white/[0.05] hover:text-bone-white"
              )}
            >
              <Icon size={19} weight={active ? "fill" : "regular"} className={active ? "text-terracotta" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-bone-white/10 px-3 pb-5 pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium text-bone-white/60 transition-colors hover:bg-bone-white/[0.05] hover:text-bone-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
        >
          <ArrowSquareOut size={19} />
          View site
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium text-bone-white/60 transition-colors hover:bg-bone-white/[0.05] hover:text-bone-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
          >
            <SignOut size={19} />
            Log out
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-[11.5px] text-bone-white/35" title={email}>
          {email}
        </p>
      </div>
    </div>
  );
}

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  // The content pane is its own scroll container, so reset it on navigation.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="flex h-full">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-charcoal lg:block">
        <SidebarContent email={email} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-charcoal/50"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-charcoal shadow-2xl">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-6 rounded-full p-2 text-bone-white/60 hover:text-bone-white"
            >
              <X size={20} />
            </button>
            <SidebarContent email={email} pathname={pathname} onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-charcoal/10 bg-bone-white px-4 py-3 lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Mark />
            <span className="font-serif text-[13px] tracking-[0.14em]">JEEVAN ADMIN</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="rounded-full p-2 text-charcoal hover:bg-charcoal/5"
          >
            <List size={22} />
          </button>
        </div>

        <div ref={mainRef} data-lenis-prevent className="admin-scroll min-h-0 flex-1 overflow-y-auto">
          <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10 lg:px-12">{children}</main>
        </div>
      </div>
    </div>
  );
}
