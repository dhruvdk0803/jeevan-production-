// Curated golden-hour editorial placeholders, each visually verified in-browser
// (grid audit) before use. Swap when real Jeevan Productions photography arrives.
function unsplash(id: string, w = 1400) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
}

export const essenceBand = {
  src: unsplash("1507525428034-b723cf961d3e", 2200),
  alt: "Golden-hour light over a calm beach",
};

export const workPreviews = [
  {
    src: unsplash("1529333166437-7750a6dd5a70", 900),
    alt: "Friends with arms raised at a rooftop gathering at golden hour",
  },
  {
    src: unsplash("1478147427282-58a87a120781", 900),
    alt: "Two people laughing together in warm natural light",
  },
  {
    src: unsplash("1600596542815-ffad4c1539a9", 900),
    alt: "Modern architecture at dusk with warm light in the windows",
  },
  {
    src: unsplash("1511795409834-ef04bbd61622", 900),
    alt: "A warmly lit dinner table set with flowers",
  },
] as const;
