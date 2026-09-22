import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata("/services", {
    title: "Services | Media, Marketing & Event Production",
    description:
      "Photography, videography, content creation, marketing strategy, website design, social media, and full event production in San Diego, Los Angeles, and Kansas City.",
  });
}

const disciplines = [
  {
    num: "01",
    kicker: "Stories",
    name: "Media",
    intro:
      "High-quality photography and videography that highlight your brand's story, services, and personality.",
    services: [
      ["Photography", "Brand, editorial, product, and event photography in natural light."],
      ["Videography", "Brand films, event films, and short-form video built to be watched twice."],
      ["Content Creation", "A steady stream of content your channels can actually keep up with."],
    ],
    tone: "bg-terracotta text-bone-white",
    chip: "text-bone-white/70",
  },
  {
    num: "02",
    kicker: "Brands",
    name: "Marketing",
    intro:
      "Strategy first, then the craft: social media, ads, email, direct mail, graphic design, and consulting.",
    services: [
      ["Marketing Strategy", "A plan connected to what your audience actually cares about."],
      ["Website Design", "Sites that feel like hospitality, built to convert without shouting."],
      ["Social Media", "Curated, consistent, human. Management and campaigns."],
      ["Graphic Design", "Identity, collateral, and campaign design with restraint."],
    ],
    tone: "bg-sage text-charcoal",
    chip: "text-charcoal/60",
  },
  {
    num: "03",
    kicker: "Experiences",
    name: "Events",
    intro:
      "Logistics, coordination, design, execution, and event marketing. Gatherings people remember.",
    services: [
      ["Event Production", "End-to-end planning and on-the-day execution."],
      ["Social Hours", "Our signature gatherings for real conversations."],
      ["Activations & Collaborations", "Brand moments people opt into, not scroll past."],
      ["Event Marketing", "The room fills because the story was told well."],
    ],
    tone: "bg-charcoal text-bone-white",
    chip: "text-bone-white/60",
  },
];

const process = [
  ["Listen", "We start with your story, your audience, and what a win looks like."],
  ["Craft", "Strategy, design, and production, shaped with intention."],
  ["Deliver", "On time, polished, and measured against the goal we set together."],
];

const offerCatalogJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Media, Marketing & Event Production",
  provider: { "@type": "Organization", name: "Jeevan Productions" },
  areaServed: ["San Diego", "Los Angeles", "Kansas City"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: disciplines.flatMap((d) =>
      d.services.map(([name, description]) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
          description,
          category: d.name,
        },
      }))
    ),
  },
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={offerCatalogJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-36 lg:px-10 lg:pt-44">
          <SplitReveal
            as="h1"
            className="max-w-3xl font-serif text-5xl leading-[1.06] text-charcoal sm:text-7xl"
          >
            Three crafts, one house.
          </SplitReveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-charcoal/70">
              Media, marketing, and events, built to work together. Bring us
              one, or bring us all three.
            </p>
          </Reveal>
        </section>

        {disciplines.map((d) => (
          <section key={d.name} className={`${d.tone} py-20 lg:py-28`}>
            <div className="mx-auto max-w-7xl px-6 lg:px-10">
              <Reveal className="flex items-baseline gap-6">
                <span className="font-serif text-sm italic opacity-60">
                  {d.kicker}
                </span>
                <h2 className="font-serif text-5xl sm:text-6xl">{d.name}</h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-xl text-[15px] leading-relaxed opacity-85">
                  {d.intro}
                </p>
              </Reveal>
              <Reveal stagger={0.08} className="mt-12 grid gap-x-14 gap-y-8 sm:grid-cols-2">
                {d.services.map(([name, line]) => (
                  <div key={name} className="border-t border-current/20 pt-5">
                    <h3 className="font-serif text-2xl">{name}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${d.chip}`}>
                      {line}
                    </p>
                  </div>
                ))}
              </Reveal>
            </div>
          </section>
        ))}

        <section className="bg-bone-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SplitReveal
              as="h2"
              className="font-serif text-4xl leading-tight text-charcoal sm:text-5xl"
            >
              How we work.
            </SplitReveal>
            <Reveal stagger={0.1} className="mt-14 grid gap-10 md:grid-cols-3">
              {process.map(([verb, line], i) => (
                <div key={verb}>
                  <span className="font-serif text-sm italic text-terracotta">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-serif text-3xl text-charcoal">
                    {verb}
                  </h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/65">
                    {line}
                  </p>
                </div>
              ))}
            </Reveal>

            <Reveal delay={0.2} className="mt-20">
              <Magnetic>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-terracotta px-10 py-4.5 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white transition-transform active:scale-[0.97]"
                >
                  Start a Project
                </Link>
              </Magnetic>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
