import "server-only";
import { requireAdmin } from "./auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/queries";
import type { PageSeo, Post, PostStatus, SiteSettings } from "@/lib/cms/types";

/** Admin read queries. Each one re-verifies the admin (RLS also enforces it). */

export type AdminPostRow = Pick<
  Post,
  "id" | "slug" | "title" | "status" | "published_at" | "updated_at" | "cover_image_url" | "tags"
>;

const ROW_COLUMNS = "id, slug, title, status, published_at, updated_at, cover_image_url, tags";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getDashboardData() {
  const { supabase } = await requireAdmin();
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const count = (status: PostStatus) =>
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", status);

  const [published, scheduled, drafts, recent] = await Promise.all([
    count("published").lte("published_at", now),
    count("published").gt("published_at", now),
    count("draft"),
    supabase.from("posts").select(ROW_COLUMNS).order("updated_at", { ascending: false }).limit(6),
  ]);
  if (recent.error) console.error("[admin] dashboard", recent.error.message);

  return {
    published: published.count ?? 0,
    scheduled: scheduled.count ?? 0,
    drafts: drafts.count ?? 0,
    recent: (recent.data ?? []) as AdminPostRow[],
    error: recent.error?.message ?? null,
    /** Timestamp the counts were computed at, for consistent status badges. */
    now: nowMs,
  };
}

export type PostFilter = "all" | "published" | "scheduled" | "draft";

export async function listAdminPosts(opts: { q?: string; status?: PostFilter }) {
  const { supabase } = await requireAdmin();
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  let query = supabase
    .from("posts")
    .select(ROW_COLUMNS)
    .order("updated_at", { ascending: false })
    .limit(500);

  const q = opts.q?.trim();
  if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);

  switch (opts.status) {
    case "published":
      query = query.eq("status", "published").lte("published_at", now);
      break;
    case "scheduled":
      query = query.eq("status", "published").gt("published_at", now);
      break;
    case "draft":
      query = query.eq("status", "draft");
      break;
  }

  const { data, error } = await query;
  if (error) console.error("[admin] listAdminPosts", error.message);
  return { posts: (data ?? []) as AdminPostRow[], error: error?.message ?? null, now: nowMs };
}

export async function getAdminPost(id: string): Promise<Post | null> {
  if (!UUID_RE.test(id)) return null;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (error) console.error("[admin] getAdminPost", error.message);
  return (data as Post) ?? null;
}

export async function getAllPageSeo(): Promise<PageSeo[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("page_seo").select("*");
  if (error) console.error("[admin] getAllPageSeo", error.message);
  return (data ?? []) as PageSeo[];
}

export async function getAdminSettings(): Promise<SiteSettings> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) console.error("[admin] getAdminSettings", error.message);
  return { ...DEFAULT_SITE_SETTINGS, ...((data as SiteSettings | null) ?? {}) };
}
