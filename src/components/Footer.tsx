import Link from "next/link";

const services = [
  "Photography",
  "Videography",
  "Content Creation",
  "Marketing Strategy",
  "Website Design",
  "Social Media",
  "Events & Experiences",
];

const pages = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/impact", label: "Impact" },
  { href: "/impact#events", label: "Social Hours" },
  { href: "/blog", label: "Journal" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="overflow-hidden bg-charcoal pt-10 text-bone-white/80">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 border-t border-bone-white/10 pt-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="max-w-xs text-sm leading-relaxed text-bone-white/55">
              A creative house for media, marketing, and events. Content,
              experiences, and connections that bring people together.
            </p>
            <p className="mt-6 font-serif text-sm italic text-bone-white/40">
              Creativity is our identity.
            </p>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-bone-white/40">
              Services
            </p>
            <ul className="mt-5 flex flex-col gap-2.5 text-sm text-bone-white/70">
              {services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-bone-white/40">
              Explore
            </p>
            <ul className="mt-5 flex flex-col gap-2.5 text-sm text-bone-white/70">
              {pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="transition-colors hover:text-terracotta"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-bone-white/40">
              Contact
            </p>
            <div className="mt-5 flex flex-col gap-2.5 text-sm text-bone-white/70">
              <a
                href="mailto:Team@JeevanProductions.com"
                className="transition-colors hover:text-terracotta"
              >
                Team@JeevanProductions.com
              </a>
              <a
                href="tel:+13103630288"
                className="transition-colors hover:text-terracotta"
              >
                San Diego / LA: (310) 363-0288
              </a>
              <a
                href="tel:+18169746089"
                className="transition-colors hover:text-terracotta"
              >
                Kansas City: (816) 974-6089
              </a>
              <p className="text-bone-white/45">Mon to Fri, 8 AM to 5 PM</p>
            </div>
          </div>
        </div>

        <p className="mt-14 flex flex-col gap-3 border-t border-bone-white/10 pt-6 text-xs text-bone-white/40 sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} Jeevan Productions LLC. All rights
            reserved.
          </span>
          <span>San Diego, Los Angeles, Kansas City</span>
        </p>
      </div>

      {/* Giant closing wordmark */}
      <p
        aria-hidden
        className="select-none whitespace-nowrap px-2 pt-10 text-center font-serif text-[9.5vw] leading-[0.95] tracking-tight text-bone-white/95"
      >
        JEEVAN <span className="text-terracotta">PRODUCTIONS</span>
      </p>
    </footer>
  );
}
