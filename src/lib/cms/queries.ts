import "server-only";
import { cache } from "react";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { PageSeo, Post, PostSummary, SiteSettings } from "./types";

/**
 * Public, read-only CMS queries. All of them use the anonymous client, so RLS
 * guarantees only published posts (published_at <= now) are ever returned.
 * Every function degrades gracefully (empty / defaults) when Supabase isn't
 * configured or errors, so the marketing site never breaks because of the CMS.
 */

const SUMMARY_COLUMNS =
  "id, slug, title, excerpt, cover_image_url, cover_image_alt, author_name, tags, reading_minutes, published_at, updated_at";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  site_name: "Jeevan Productions",
  default_title:
    "Jeevan Productions | Media, Marketing & Events | San Diego, LA, Kansas City",
  default_description:
    "Jeevan Productions is a creative house for media, marketing, and events in San Diego, Los Angeles, and Kansas City. Photography, videography, marketing strategy, web design, and unforgettable experiences.",
  default_og_image_url: null,
  keywords: [
    "creative agency San Diego",
    "media production",
    "event production",
    "marketing agency",
    "photography",
    "videography",
    "Jeevan Productions",
  ],
  twitter_handle: "",
  instagram_url: "",
  linkedin_url: "",
  contact_email: "",
  contact_phone: "",
  google_site_verification: "",
  updated_at: new Date(0).toISOString(),
};

export const getPublishedPosts = cache(
  async (opts: { limit?: number; tag?: string } = {}): Promise<PostSummary[]> => {
    if (!isSupabaseConfigured) return [];
    let query = createSupabasePublicClient()
      .from("posts")
      .select(SUMMARY_COLUMNS)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });
    if (opts.tag) query = query.contains("tags", [opts.tag]);
    if (opts.limit) query = query.limit(opts.limit);
    const { data, error } = await query;
    if (error) {
      console.error("[cms] getPublishedPosts", error.message);
      return [];
    }
    return (data ?? []) as PostSummary[];
  }
);

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await createSupabasePublicClient()
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error) {
    console.error("[cms] getPostBySlug", error.message);
    return null;
  }
  return (data as Post) ?? null;
});

/** Slugs + lastmod for sitemap / generateStaticParams. Excludes noindex posts when `indexableOnly`. */
export const getPublishedSlugs = cache(
  async (
    opts: { indexableOnly?: boolean } = {}
  ): Promise<{ slug: string; updated_at: string }[]> => {
    if (!isSupabaseConfigured) return [];
    let query = createSupabasePublicClient()
      .from("posts")
      .select("slug, updated_at")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString());
    if (opts.indexableOnly) query = query.eq("noindex", false);
    const { data, error } = await query;
    if (error) {
      console.error("[cms] getPublishedSlugs", error.message);
      return [];
    }
    return data ?? [];
  }
);

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured) return DEFAULT_SITE_SETTINGS;
  const { data, error } = await createSupabasePublicClient()
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("[cms] getSiteSettings", error.message);
    return DEFAULT_SITE_SETTINGS;
  }
  return { ...DEFAULT_SITE_SETTINGS, ...(data as SiteSettings) };
});

export const getPageSeo = cache(async (path: string): Promise<PageSeo | null> => {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await createSupabasePublicClient()
    .from("page_seo")
    .select("*")
    .eq("path", path)
    .maybeSingle();
  if (error) {
    console.error("[cms] getPageSeo", error.message);
    return null;
  }
  return (data as PageSeo) ?? null;
});
