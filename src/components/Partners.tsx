import { Reveal } from "./Reveal";

// Community partnerships named in the JP branding doc. Wordmark treatment
// (desaturated, color on hover) until official logo files are provided.
const partners = [
  "The Old Globe",
  "San Diego Opera",
  "City Heights CDC",
  "The Britannia Tearooms",
];

export function Partners() {
  return (
    <section className="border-y border-charcoal/10 bg-bone-white py-14">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <p className="text-center font-serif text-sm italic text-charcoal/50">
            Proudly working alongside organizations across our communities
          </p>
        </Reveal>
        <Reveal stagger={0.06} className="mt-8 flex flex-wrap items-center justify-center gap-x-14 gap-y-5">
          {partners.map((partner) => (
            <span
              key={partner}
              className="cursor-default font-serif text-xl text-charcoal/35 transition-colors duration-300 hover:text-terracotta sm:text-2xl"
            >
              {partner}
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
