import slugify from "slugify";
import type { PostStatus } from "@/lib/cms/types";

/**
 * Client-safe helpers and types shared by admin Server Actions and the admin
 * UI. Nothing in here may touch the server (no cookies, no secrets).
 */

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toSlug(input: string) {
  return slugify(input, { lower: true, strict: true, trim: true })
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96)
    .replace(/-$/, "");
}

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export type SaveIntent = "save" | "publish" | "unpublish";

/** Everything the post editor sends to `savePost`. */
export type PostInput = {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string | null;
  cover_image_alt: string;
  author_name: string;
  tags: string[];
  status: PostStatus;
  /** ISO string, or null for "now on publish". */
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  og_image_url: string | null;
  canonical_url: string | null;
  noindex: boolean;
};

export type SavedPost = {
  id: string;
  slug: string;
  status: PostStatus;
  published_at: string | null;
  content_html: string;
  updated_at: string;
};

export type PageSeoInput = {
  path: string;
  title: string;
  description: string;
  og_image_url: string | null;
  noindex: boolean;
};

export type SettingsInput = {
  site_name: string;
  default_title: string;
  default_description: string;
  default_og_image_url: string | null;
  keywords: string[];
  twitter_handle: string;
  instagram_url: string;
  linkedin_url: string;
  contact_email: string;
  contact_phone: string;
  google_site_verification: string;
};

export const SEO_LIMITS = {
  titleMax: 60,
  titleMin: 30,
  descriptionMax: 160,
  descriptionMin: 70,
} as const;

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isFutureDate(iso: string | null) {
  return !!iso && new Date(iso).getTime() > Date.now();
}

/** Display status, accounting for future publish dates. */
export function displayStatus(
  status: PostStatus,
  publishedAt: string | null,
  now = Date.now()
): "draft" | "published" | "scheduled" {
  if (status === "draft") return "draft";
  if (publishedAt && new Date(publishedAt).getTime() > now) return "scheduled";
  return "published";
}
