import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ServiceLockup } from "@/components/Logo";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata("/about", {
    title: "About | A Creative House",
    description:
      "Jeevan means life. We are a creative house for media, marketing, and events, founded by Jeevan Dhaker, with over five decades of collective experience behind the team.",
  });
}

const aboutPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Jeevan Productions",
  description:
    "Jeevan means life. We are a creative house for media, marketing, and events, founded by Jeevan Dhaker.",
};

const experience = [
  ["Personal", "You talk to the people doing the work, not an account layer."],
  ["Intentional", "Every choice has a reason. Nothing ships by default."],
  ["Premium", "Craft you can feel, without the pretense."],
  ["Welcoming", "The room is warm before the work begins."],
  ["California", "Golden-hour optimism, coast to coast."],
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutPageJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-36 lg:px-10 lg:pt-44">
          <Reveal>
            <ServiceLockup />
          </Reveal>
          <SplitReveal
            as="h1"
            className="mt-8 max-w-4xl font-serif text-5xl leading-[1.08] text-charcoal sm:text-7xl"
          >
            Jeevan means <em className="pb-1 italic leading-[1.1] text-terracotta">life.</em>
          </SplitReveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-lg text-[15px] leading-relaxed text-charcoal/70">
              We started this house because the best work, and the best rooms,
              feel alive. Luxury without pretense. Professional without the
              corporate gloss. Creative without the chaos.
            </p>
          </Reveal>
        </section>

        <section className="border-t border-charcoal/10 py-24 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
            <SplitReveal
              as="h2"
              className="font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
            >
              A house, not an agency.
            </SplitReveal>
            <Reveal delay={0.1}>
              <p className="text-[15px] leading-relaxed text-charcoal/75">
                Founded by Jeevan Dhaker, with over five decades of collective
                experience in strategy, storytelling, and execution behind the
                team. We work across San Diego, Los Angeles, and Kansas City,
                for businesses, organizations, venues, and communities that
                value meaningful experiences and exceptional presentation.
              </p>
              <p className="mt-5 text-[15px] leading-relaxed text-charcoal/75">
                Stories become media. Brands become marketing. Experiences
                become events. Under one roof, they stay in tune with each
                other.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="border-t border-charcoal/10 py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SplitReveal
              as="h2"
              className="max-w-xl font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
            >
              What working with us feels like.
            </SplitReveal>
            <Reveal stagger={0.08} className="mt-14 flex flex-col">
              {experience.map(([word, line], i) => (
                <div
                  key={word}
                  className="grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-charcoal/10 py-6 first:border-t sm:grid-cols-[4rem_1fr_1.2fr]"
                >
                  <span className="font-serif text-sm italic text-charcoal/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-3xl text-charcoal">{word}</h3>
                  <p className="col-start-2 text-sm leading-relaxed text-charcoal/60 sm:col-start-3">
                    {line}
                  </p>
                </div>
              ))}
            </Reveal>

            <Reveal delay={0.15} className="mt-16">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 border-b border-terracotta pb-1 text-[13px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors hover:text-terracotta"
              >
                Come say hello
                <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
