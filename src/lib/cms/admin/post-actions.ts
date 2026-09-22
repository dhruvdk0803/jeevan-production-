"use server";

import { revalidatePath } from "next/cache";
import { getAdminForAction, NOT_ALLOWED } from "./auth";
import {
  SLUG_RE,
  isHttpUrl,
  type ActionResult,
  type PostInput,
  type SaveIntent,
  type SavedPost,
} from "./shared";
import { readingMinutes, sanitizePostHtml } from "@/lib/cms/sanitize";
import { pathsAffectedByPost } from "@/lib/seo";
import type { PostStatus } from "@/lib/cms/types";

function revalidatePost(...slugs: (string | null | undefined)[]) {
  const paths = new Set<string>();
  for (const slug of slugs) {
    if (slug) pathsAffectedByPost(slug).forEach((p) => paths.add(p));
  }
  pathsAffectedByPost().forEach((p) => paths.add(p));
  paths.forEach((p) => revalidatePath(p));
  // Catch any nested blog routes (tag pages, pagination) as well.
  revalidatePath("/blog", "layout");
}

const clean = (value: unknown, max: number) =>
  (typeof value === "string" ? value : "").trim().slice(0, max);

const cleanUrl = (value: unknown) => {
  const url = clean(value, 2048);
  return url ? url : null;
};

export async function savePost(
  input: PostInput,
  intent: SaveIntent
): Promise<ActionResult<SavedPost>> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_ALLOWED;

  const fieldErrors: Record<string, string> = {};
  const title = clean(input.title, 200);
  const slug = clean(input.slug, 120);
  const coverUrl = cleanUrl(input.cover_image_url);
  const coverAlt = clean(input.cover_image_alt, 300);
  const ogUrl = cleanUrl(input.og_image_url);
  const canonical = cleanUrl(input.canonical_url);

  if (!title) fieldErrors.title = "Give the post a title.";
  if (!slug) fieldErrors.slug = "Add a URL slug.";
  else if (!SLUG_RE.test(slug))
    fieldErrors.slug = "Use lowercase letters, numbers and single hyphens only.";
  if (coverUrl && !isHttpUrl(coverUrl)) fieldErrors.cover_image_url = "Enter a full image URL (https://…).";
  if (coverUrl && !coverAlt) fieldErrors.cover_image_alt = "Describe the cover image for screen readers and SEO.";
  if (ogUrl && !isHttpUrl(ogUrl)) fieldErrors.og_image_url = "Enter a full image URL (https://…).";
  if (canonical && !isHttpUrl(canonical)) fieldErrors.canonical_url = "Enter a full URL (https://…).";

  let publishedAt: string | null = null;
  if (input.published_at) {
    const d = new Date(input.published_at);
    if (Number.isNaN(d.getTime())) fieldErrors.published_at = "That publish date isn't valid.";
    else publishedAt = d.toISOString();
  }

  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: "Fix the highlighted fields and try again.", fieldErrors };
  }

  const status: PostStatus =
    intent === "publish"
      ? "published"
      : intent === "unpublish"
        ? "draft"
        : input.status === "published"
          ? "published"
          : "draft";
  if (status === "published" && !publishedAt) publishedAt = new Date().toISOString();

  const contentHtml = sanitizePostHtml(typeof input.content_html === "string" ? input.content_html : "");
  const tags = Array.from(
    new Set((Array.isArray(input.tags) ? input.tags : []).map((t) => clean(t, 40)).filter(Boolean))
  ).slice(0, 20);

  const row = {
    title,
    slug,
    excerpt: clean(input.excerpt, 600),
    content_html: contentHtml,
    reading_minutes: readingMinutes(contentHtml),
    cover_image_url: coverUrl,
    cover_image_alt: coverUrl ? coverAlt : "",
    author_name: clean(input.author_name, 120) || "Jeevan Productions",
    tags,
    status,
    published_at: publishedAt,
    seo_title: clean(input.seo_title, 200),
    seo_description: clean(input.seo_description, 400),
    focus_keyword: clean(input.focus_keyword, 100),
    og_image_url: ogUrl,
    canonical_url: canonical,
    noindex: Boolean(input.noindex),
  };

  const { supabase } = admin;
  let previousSlug: string | null = null;

  if (input.id) {
    const { data: existing, error: findError } = await supabase
      .from("posts")
      .select("slug")
      .eq("id", input.id)
      .maybeSingle();
    if (findError) return { ok: false, error: findError.message };
    if (!existing) return { ok: false, error: "This post no longer exists. It may have been deleted." };
    previousSlug = existing.slug as string;
  }

  const query = input.id
    ? supabase.from("posts").update(row).eq("id", input.id)
    : supabase.from("posts").insert(row);
  const { data, error } = await query
    .select("id, slug, status, published_at, content_html, updated_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "Another post already uses that slug.",
        fieldErrors: { slug: "Another post already uses this slug. Pick a different one." },
      };
    }
    if (error.code === "23514") {
      return {
        ok: false,
        error: "The slug format isn't valid.",
        fieldErrors: { slug: "Use lowercase letters, numbers and single hyphens only." },
      };
    }
    console.error("[admin] savePost", error);
    return { ok: false, error: error.message || "Couldn't save the post." };
  }

  revalidatePost(slug, previousSlug !== slug ? previousSlug : null);
  return { ok: true, data: data as SavedPost };
}

export async function deletePost(id: string): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return NOT_ALLOWED;
  const { supabase } = admin;

  const { data: existing } = await supabase.from("posts").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) {
    console.error("[admin] deletePost", error);
    return { ok: false, error: error.message || "Couldn't delete the post." };
  }
  revalidatePost(existing?.slug as string | undefined);
  revalidatePath("/admin/posts");
  revalidatePath("/admin");
  return { ok: true, data: null };
}
