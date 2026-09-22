import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/Contact";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata("/contact", {
    title: "Contact | Start a Project",
    description:
      "Tell us what you're working on. Media, marketing, and events across San Diego, Los Angeles, and Kansas City. Team@JeevanProductions.com",
  });
}

const contactPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Jeevan Productions",
  description:
    "Tell us what you're working on. Media, marketing, and events across San Diego, Los Angeles, and Kansas City.",
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactPageJsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Nav />
      <main className="flex-1 bg-bone-white">
        <section className="mx-auto max-w-7xl px-6 pt-36 lg:px-10 lg:pt-44">
          <SplitReveal
            as="h1"
            className="max-w-3xl font-serif text-5xl leading-[1.06] text-charcoal sm:text-7xl"
          >
            Come say hello.
          </SplitReveal>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
