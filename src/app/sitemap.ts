import type { MetadataRoute } from "next";
import { getPublishedSlugs } from "@/lib/cms/queries";
import { absoluteUrl, STATIC_ROUTES } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getPublishedSlugs({ indexableOnly: true });

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(),
    changeFrequency: route.path === "/" ? "weekly" : "monthly",
    priority: route.path === "/" ? 1 : route.path === "/blog" ? 0.8 : 0.6,
  }));

  const postEntries: MetadataRoute.Sitemap = slugs.map(({ slug, updated_at }) => ({
    url: absoluteUrl(`/blog/${slug}`),
    lastModified: new Date(updated_at),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticEntries, ...postEntries];
}
