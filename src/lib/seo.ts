import "server-only";
import type { Metadata } from "next";
import { getPageSeo, getSiteSettings } from "@/lib/cms/queries";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL in production (no trailing slash). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://jeevanproductions.com"
).replace(/\/$/, "");

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Every static route. Used by the sitemap and the admin "Page SEO" screen. */
export const STATIC_ROUTES: { path: string; label: string }[] = [
  { path: "/", label: "Home" },
  { path: "/services", label: "Services" },
  { path: "/about", label: "About" },
  { path: "/impact", label: "Impact" },
  { path: "/careers", label: "Careers" },
  { path: "/contact", label: "Contact" },
  { path: "/blog", label: "Journal (blog index)" },
];

/**
 * Metadata for a static route: code-defined defaults, overridden by whatever
 * the admin saved under Page SEO for that path.
 * Usage in a page:  export const generateMetadata = () => pageMetadata("/about", { title, description });
 */
export async function pageMetadata(
  path: string,
  fallback: { title: string; description: string; image?: string }
): Promise<Metadata> {
  const [override, settings] = await Promise.all([
    getPageSeo(path),
    getSiteSettings(),
  ]);
  const title = override?.title || fallback.title;
  const description = override?.description || fallback.description;
  const image =
    override?.og_image_url || fallback.image || settings.default_og_image_url || undefined;
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: override?.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: settings.site_name,
      locale: "en_US",
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
      ...(settings.twitter_handle ? { site: settings.twitter_handle } : {}),
    },
  };
}

/** Pages to revalidate after a CMS write. */
export function pathsAffectedByPost(slug?: string) {
  return ["/", "/blog", "/sitemap.xml", "/rss.xml", ...(slug ? [`/blog/${slug}`] : [])];
}
