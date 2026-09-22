import "server-only";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import type { SiteSettings } from "@/lib/cms/types";

/**
 * JSON-LD builders shared across layout + pages. Kept separate from
 * src/lib/seo.ts (owned by the metadata helper) so both can be imported
 * independently without collisions.
 */

const LOGO_URL = absoluteUrl("/icon.svg");
const BRAND_EMAIL = "Team@JeevanProductions.com";

function socialLinks(settings: SiteSettings): string[] {
  return [settings.instagram_url, settings.linkedin_url].filter(
    (url): url is string => Boolean(url)
  );
}

/** Organization + ProfessionalService, merged into one entity via @id. */
export function organizationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: settings.site_name,
    url: SITE_URL,
    logo: LOGO_URL,
    image: LOGO_URL,
    email: settings.contact_email || BRAND_EMAIL,
    description: settings.default_description,
    areaServed: [
      { "@type": "City", name: "San Diego" },
      { "@type": "City", name: "Los Angeles" },
      { "@type": "City", name: "Kansas City" },
    ],
    sameAs: socialLinks(settings),
  };
}

export function websiteJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: settings.site_name,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
