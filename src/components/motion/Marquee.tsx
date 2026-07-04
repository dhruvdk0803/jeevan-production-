/** Single kinetic marquee band (max one per page). Pure CSS animation, reduced-motion safe. */
export function Marquee() {
  const phrase = (
    <>
      <span className="font-serif text-5xl text-charcoal sm:text-7xl">
        Stories that gather people
      </span>
      <span
        aria-hidden
        className="mx-8 inline-block h-2 w-2 rounded-full bg-terracotta align-middle sm:mx-12"
      />
      <span className="font-serif text-5xl italic text-terracotta sm:text-7xl">
        brands that feel alive
      </span>
      <span
        aria-hidden
        className="mx-8 inline-block h-2 w-2 rounded-full bg-terracotta align-middle sm:mx-12"
      />
    </>
  );

  return (
    <section
      aria-label="Stories that gather people, brands that feel alive"
      className="overflow-hidden border-y border-charcoal/10 bg-bone-white py-10 sm:py-14"
    >
      <div className="marquee-track flex w-max items-center whitespace-nowrap will-change-transform">
        <div aria-hidden className="flex items-center">
          {phrase}
        </div>
        <div aria-hidden className="flex items-center">
          {phrase}
        </div>
      </div>
    </section>
  );
}
