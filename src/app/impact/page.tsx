import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata("/impact", {
    title: "Impact",
    description:
      "Community stories, partnerships, and giving back, and how Jeevan Productions works to leave every community better than we found it.",
  });
}

const events = [
  {
    name: "Social Hours",
    line: "Monthly gatherings for real conversations. No name tags required.",
  },
  {
    name: "Coffee & Conversations",
    line: "Slow mornings with fast friends, hosted at local coffee houses.",
  },
  {
    name: "Seven Bridges",
    line: "A walk, a talk, and the best views the city has to offer.",
  },
  {
    name: "Afternoon Tea",
    line: "Traditional tea service and guided introductions at The Britannia Tearooms.",
  },
  {
    name: "Volunteer Days",
    line: "Hands-on time with the organizations doing the real work.",
  },
];

const partnerships = [
  "The Old Globe",
  "San Diego Opera",
  "City Heights CDC",
  "Local museums, libraries & coffee houses",
];

export default function ImpactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Impact", path: "/impact" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        {/* Opening statement */}
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-36 lg:px-10 lg:pt-44">
          <Reveal>
            <h1 className="font-serif text-5xl leading-[1.08] text-charcoal sm:text-6xl">
              Impact<span className="text-terracotta">.</span>
            </h1>
            <p className="mt-8 max-w-2xl font-serif text-2xl italic leading-snug text-charcoal/85 sm:text-3xl">
              This page isn&apos;t about us.
            </p>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-charcoal/70">
              It&apos;s about the incredible people, organizations, and
              communities we&apos;re grateful to meet along the way.
              We&apos;re simply honored to be a small part of their story.
            </p>
          </Reveal>
        </section>

        {/* Philosophy */}
        <section className="bg-charcoal py-20 text-bone-white lg:py-28">
          <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
            <Reveal>
              <p className="font-serif text-3xl leading-snug sm:text-4xl lg:text-[2.6rem]">
                <em className="text-soft-gold">
                  “Business should leave a community better than it found
                  it.”
                </em>
              </p>
              <p className="mx-auto mt-8 max-w-md text-[15px] leading-relaxed text-bone-white/60">
                We believe creativity should create opportunity, not just
                marketing.
              </p>
            </Reveal>
          </div>
        </section>

        {/* JP Gives */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-24">
            <Reveal>
              <p className="font-serif text-sm italic text-sage">
                Giving back
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-charcoal sm:text-5xl">
                JP Gives<span className="text-terracotta">.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-lg leading-relaxed text-charcoal/80">
                Every year, one nonprofit receives a complete creative
                package from our team: a new website, brand photography, a
                promotional video, and marketing consultation. Completely
                free.
              </p>
              <p className="mt-5 text-[15px] leading-relaxed text-charcoal/65">
                We document the journey and share the story, because the
                best way to show what we value is to put it to work.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Community events */}
        <section id="events" className="border-t border-charcoal/10 bg-bone-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <Reveal>
              <h2 className="max-w-lg font-serif text-4xl leading-tight text-charcoal sm:text-5xl">
                Community <em className="text-terracotta">events.</em>
              </h2>
            </Reveal>
            <Reveal stagger={0.07} className="mt-14 flex flex-col">
              {events.map((event, i) => (
                <div
                  key={event.name}
                  className="grid grid-cols-[3rem_1fr] items-baseline gap-4 border-b border-charcoal/10 py-6 first:border-t sm:grid-cols-[4rem_1fr_1.2fr]"
                >
                  <span className="font-serif text-sm italic text-charcoal/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif text-2xl text-charcoal">
                    {event.name}
                  </h3>
                  <p className="col-start-2 text-sm leading-relaxed text-charcoal/60 sm:col-start-3">
                    {event.line}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Partnerships + stories note */}
        <section className="border-t border-charcoal/10 bg-bone-white py-24 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
            <Reveal>
              <h2 className="font-serif text-3xl text-charcoal">
                In the community <em className="text-terracotta">with</em>
              </h2>
              <ul className="mt-8 flex flex-col">
                {partnerships.map((partner) => (
                  <li
                    key={partner}
                    className="border-b border-charcoal/10 py-4 font-serif text-xl text-charcoal/70 first:border-t"
                  >
                    {partner}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-3xl text-charcoal">
                Stories, <em className="text-terracotta">soon.</em>
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-charcoal/70">
                We&apos;re gathering the first community stories now: the
                nonprofits, small businesses, artists, and neighbors
                we&apos;ve been lucky to work alongside. They&apos;ll live
                here as they&apos;re told.
              </p>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-charcoal/70">
                Know an organization we should meet?{" "}
                <a
                  href="mailto:Team@JeevanProductions.com"
                  className="text-terracotta underline-offset-4 hover:underline"
                >
                  Introduce us.
                </a>
              </p>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
