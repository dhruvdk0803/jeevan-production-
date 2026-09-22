import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { CareersForm } from "@/components/CareersForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata("/careers", {
    title: "Careers",
    description:
      "Join Jeevan Productions, a creative house for media, marketing, and events in San Diego, Los Angeles, and Kansas City. We'd love to hear from you.",
  });
}

export default function CareersPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-36 lg:px-10 lg:pt-44">
          <Reveal>
            <h1 className="max-w-2xl font-serif text-5xl leading-[1.08] text-charcoal sm:text-6xl">
              Careers<span className="text-terracotta">.</span>
            </h1>
            <p className="mt-8 max-w-xl font-serif text-2xl italic leading-snug text-charcoal/85 sm:text-3xl">
              We believe exceptional work is created by exceptional people.
            </p>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-charcoal/70">
              Jeevan Productions brings together creative professionals across
              media, marketing, and events to produce thoughtful work,
              meaningful experiences, and lasting relationships.
            </p>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-charcoal/70">
              If you&apos;re passionate about your craft and enjoy
              collaborating with like-minded people, we&apos;d love to hear
              from you.
            </p>
          </Reveal>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-10 lg:pb-32">
          <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            <Reveal>
              <h2 className="font-serif text-3xl text-charcoal">
                Introduce <em className="text-terracotta">yourself.</em>
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-charcoal/70">
                No open-role formality here. Tell us who you are, what you
                make, and what you&apos;d love to work on. We read everything.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <CareersForm />
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
