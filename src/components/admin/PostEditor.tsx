"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowSquareOut, ArrowsClockwise, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { Post } from "@/lib/cms/types";
import { savePost } from "@/lib/cms/admin/post-actions";
import { runSeoChecks, seoScore, wordCount } from "@/lib/cms/admin/seo-checks";
import {
  SEO_LIMITS,
  SLUG_RE,
  displayStatus,
  isFutureDate,
  toSlug,
  type PostInput,
  type SaveIntent,
} from "@/lib/cms/admin/shared";
import { DeletePostButton } from "./DeletePostButton";
import { ImageField } from "./ImageField";
import { RichTextEditor } from "./RichTextEditor";
import { SeoChecklist, SeoScore } from "./SeoChecklist";
import { SerpPreview } from "./SerpPreview";
import { TagInput } from "./TagInput";
import { altFromFilename } from "./upload";
import { isoToLocalInput, localInputToIso, useMounted } from "./useMounted";
import { useUnsavedChanges } from "./useUnsavedChanges";
import { Button, Card, CharCounter, Field, StatusBadge, cx, inputClass, labelClass } from "./ui";

type FormState = Omit<PostInput, "id">;

function fromPost(post: Post | null): FormState {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    content_html: post?.content_html ?? "",
    cover_image_url: post?.cover_image_url ?? null,
    cover_image_alt: post?.cover_image_alt ?? "",
    author_name: post?.author_name ?? "Jeevan Productions",
    tags: post?.tags ?? [],
    status: post?.status ?? "draft",
    published_at: post?.published_at ?? null,
    seo_title: post?.seo_title ?? "",
    seo_description: post?.seo_description ?? "",
    focus_keyword: post?.focus_keyword ?? "",
    og_image_url: post?.og_image_url ?? null,
    canonical_url: post?.canonical_url ?? null,
    noindex: post?.noindex ?? false,
  };
}

const same = (a: FormState, b: FormState) => JSON.stringify(a) === JSON.stringify(b);

export function PostEditor({
  post,
  siteUrl,
  siteName,
}: {
  post: Post | null;
  siteUrl: string;
  siteName: string;
}) {
  const router = useRouter();
  const mounted = useMounted();
  const [id, setId] = useState<string | null>(post?.id ?? null);
  const [form, setForm] = useState<FormState>(() => fromPost(post));
  const [baseline, setBaseline] = useState<FormState>(() => fromPost(post));
  const [slugTouched, setSlugTouched] = useState(Boolean(post?.slug));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<SaveIntent | null>(null);
  const savingRef = useRef(false);
  const [savedSlug, setSavedSlug] = useState(post?.slug ?? "");

  const dirty = !same(form, baseline);
  useUnsavedChanges(dirty);

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  }, []);

  const onBodyChange = useCallback((html: string) => set("content_html", html), [set]);
  const onBodyReady = useCallback((html: string) => {
    // Baseline on Tiptap's normalised HTML so opening a post isn't "dirty".
    setForm((f) => ({ ...f, content_html: html }));
    setBaseline((b) => ({ ...b, content_html: html }));
  }, []);

  function onTitleChange(title: string) {
    setForm((f) => ({ ...f, title, ...(slugTouched ? {} : { slug: toSlug(title) }) }));
    setErrors((e) => {
      if (!e.title && !e.slug) return e;
      const next = { ...e };
      delete next.title;
      delete next.slug;
      return next;
    });
  }

  const host = useMemo(() => {
    try {
      return new URL(siteUrl).host;
    } catch {
      return "";
    }
  }, [siteUrl]);

  const effectiveTitle = form.seo_title.trim() || form.title;
  const effectiveDescription = form.seo_description.trim() || form.excerpt;
  const checks = useMemo(
    () =>
      runSeoChecks({
        title: effectiveTitle,
        description: effectiveDescription,
        slug: form.slug,
        keyword: form.focus_keyword,
        html: form.content_html,
        coverUrl: form.cover_image_url,
        coverAlt: form.cover_image_alt,
        siteHost: host,
      }),
    [effectiveTitle, effectiveDescription, form.slug, form.focus_keyword, form.content_html, form.cover_image_url, form.cover_image_alt, host]
  );
  const score = seoScore(checks);
  const words = wordCount(form.content_html);

  const state = mounted ? displayStatus(form.status, form.published_at) : form.status;
  const isFuture = mounted && isFutureDate(form.published_at);
  const liveUrl = `${siteUrl}/blog/${form.slug || "your-post-slug"}`;

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Give the post a title.";
    if (!form.slug) e.slug = "Add a URL slug.";
    else if (!SLUG_RE.test(form.slug)) e.slug = "Use lowercase letters, numbers and single hyphens only.";
    if (form.cover_image_url && !form.cover_image_alt.trim())
      e.cover_image_alt = "Describe the cover image for screen readers and SEO.";
    return e;
  }

  async function save(intent: SaveIntent) {
    if (savingRef.current) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error("Fix the highlighted fields and try again.");
      document.getElementById(`post-${Object.keys(clientErrors)[0]}`)?.focus();
      return;
    }

    savingRef.current = true;
    setSaving(intent);
    const snapshot = form;
    try {
      const result = await savePost({ ...snapshot, id }, intent);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        const first = Object.keys(result.fieldErrors ?? {})[0];
        if (first) document.getElementById(`post-${first}`)?.focus();
        return;
      }
      const saved = result.data;
      const patch = { status: saved.status, published_at: saved.published_at };
      setForm((f) => ({ ...f, ...patch }));
      setBaseline({ ...snapshot, ...patch });
      setSavedSlug(saved.slug);
      setErrors({});

      const scheduled = saved.status === "published" && isFutureDate(saved.published_at);
      toast.success(
        intent === "publish"
          ? scheduled
            ? "Post scheduled."
            : "Post published."
          : intent === "unpublish"
            ? "Post moved back to drafts."
            : "Changes saved."
      );

      if (!id) {
        setId(saved.id);
        router.replace(`/admin/posts/${saved.id}`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Couldn't reach the server. Your changes are still here; try again.");
    } finally {
      savingRef.current = false;
      setSaving(null);
    }
  }

  const onShortcut = useEffectEvent((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      void save("save");
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onShortcut(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const published = form.status === "published";
  const slugChangedWhileLive = published && savedSlug && form.slug !== savedSlug;

  return (
    <div>
      {/* Action bar */}
      <div className="sticky top-0 z-20 -mx-4 mb-8 flex flex-wrap items-center gap-3 border-b border-charcoal/10 bg-bone-white/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1.5 rounded-full py-1.5 pr-2 text-[13px] font-medium text-charcoal/60 hover:text-charcoal"
        >
          <ArrowLeft size={15} />
          Posts
        </Link>
        <StatusBadge status={state} />
        <span aria-live="polite" className={cx("text-[12.5px]", dirty ? "text-[#8a6a1f]" : "text-charcoal/45")}>
          {saving ? "Saving…" : dirty ? "Unsaved changes" : id ? "All changes saved" : "New post"}
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {published ? (
            <>
              <Button variant="ghost" onClick={() => void save("unpublish")} disabled={!!saving}>
                {saving === "unpublish" ? "Unpublishing…" : "Unpublish"}
              </Button>
              <Button variant="primary" onClick={() => void save("save")} disabled={!!saving}>
                {saving === "save" ? "Updating…" : "Update"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => void save("save")} disabled={!!saving}>
                {saving === "save" ? "Saving…" : "Save draft"}
              </Button>
              <Button variant="primary" onClick={() => void save("publish")} disabled={!!saving}>
                {saving === "publish" ? "Publishing…" : isFuture ? "Schedule" : "Publish"}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex flex-col gap-2">
            <label htmlFor="post-title" className="sr-only">
              Title
            </label>
            <textarea
              id="post-title"
              rows={1}
              value={form.title}
              onChange={(e) => onTitleChange(e.target.value.replace(/\n/g, " "))}
              placeholder="Post title"
              aria-invalid={!!errors.title || undefined}
              aria-describedby={errors.title ? "post-title-error" : undefined}
              className="field-sizing-content w-full resize-none bg-transparent font-serif text-[2rem] leading-tight text-charcoal placeholder:text-charcoal/25 focus:outline-none sm:text-[2.6rem]"
            />
            {errors.title && (
              <p id="post-title-error" role="alert" className="text-[12.5px] text-red-800">
                {errors.title}
              </p>
            )}
          </div>

          <Field
            id="post-slug"
            label="URL slug"
            error={errors.slug}
            hint={
              slugChangedWhileLive
                ? undefined
                : slugTouched
                  ? "Lowercase letters, numbers and hyphens."
                  : "Generated from the title until you edit it."
            }
            aside={
              slugTouched && (
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false);
                    set("slug", toSlug(form.title));
                  }}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-terracotta hover:underline"
                >
                  <ArrowsClockwise size={13} />
                  Regenerate from title
                </button>
              )
            }
          >
            <div
              className={cx(
                "flex items-center overflow-hidden rounded-lg border bg-white transition-colors focus-within:border-terracotta focus-within:ring-2 focus-within:ring-terracotta/20",
                errors.slug ? "border-red-700/60" : "border-charcoal/15 hover:border-charcoal/25"
              )}
            >
              <span className="select-none border-r border-charcoal/10 bg-charcoal/[0.03] px-3 py-2.5 text-[13.5px] text-charcoal/45">
                /blog/
              </span>
              <input
                id="post-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase().replace(/[\s_]+/g, "-"));
                }}
                onBlur={() => form.slug && set("slug", toSlug(form.slug))}
                spellCheck={false}
                autoCapitalize="off"
                aria-invalid={!!errors.slug || undefined}
                aria-describedby={errors.slug ? "post-slug-error" : "post-slug-hint"}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[14.5px] focus:outline-none"
              />
            </div>
            {slugChangedWhileLive && !errors.slug && (
              <p className="flex items-start gap-1.5 text-[12.5px] text-[#8a6a1f]">
                <Warning size={14} className="mt-0.5 shrink-0" />
                This post is live. Changing the slug breaks existing links to /blog/{savedSlug}.
              </p>
            )}
          </Field>

          <Field
            id="post-excerpt"
            label="Excerpt"
            hint="Shown on the Journal index and used as the meta description if you don't set one."
            aside={<CharCounter value={form.excerpt} max={SEO_LIMITS.descriptionMax} />}
          >
            <textarea
              id="post-excerpt"
              rows={3}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              aria-describedby="post-excerpt-hint"
              className={cx(inputClass, "resize-y leading-relaxed")}
            />
          </Field>

          <div className="flex flex-col gap-2">
            <span id="post-body-label" className={labelClass}>
              Body
            </span>
            <RichTextEditor
              initialHtml={post?.content_html ?? ""}
              onChange={onBodyChange}
              onReady={onBodyReady}
              labelledBy="post-body-label"
            />
            <p className="text-[12.5px] text-charcoal/45">
              {words} words · about {Math.max(1, Math.round(words / 220))} min read
            </p>
          </div>

          {/* SEO */}
          <Card
            title="Search & social"
            description="How this post appears in Google and when shared. Empty fields fall back to the title, excerpt and cover image."
          >
            <div className="flex flex-col gap-6">
              <SerpPreview
                siteName={siteName}
                url={form.canonical_url || liveUrl}
                title={`${effectiveTitle}${effectiveTitle ? ` | ${siteName}` : ""}`}
                description={effectiveDescription}
                date={
                  mounted && form.published_at
                    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(form.published_at))
                    : null
                }
              />

              <Field
                id="post-seo_title"
                label="SEO title"
                hint={`Defaults to the post title. “ | ${siteName}” is appended automatically.`}
                aside={<CharCounter value={effectiveTitle} max={SEO_LIMITS.titleMax} min={SEO_LIMITS.titleMin} />}
              >
                <input
                  id="post-seo_title"
                  value={form.seo_title}
                  onChange={(e) => set("seo_title", e.target.value)}
                  placeholder={form.title || "Post title"}
                  aria-describedby="post-seo_title-hint"
                  className={inputClass}
                />
              </Field>

              <Field
                id="post-seo_description"
                label="Meta description"
                hint={`Aim for ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax} characters. Defaults to the excerpt.`}
                aside={
                  <CharCounter
                    value={effectiveDescription}
                    max={SEO_LIMITS.descriptionMax}
                    min={SEO_LIMITS.descriptionMin}
                  />
                }
              >
                <textarea
                  id="post-seo_description"
                  rows={3}
                  value={form.seo_description}
                  onChange={(e) => set("seo_description", e.target.value)}
                  placeholder={form.excerpt || "A compelling summary that earns the click."}
                  aria-describedby="post-seo_description-hint"
                  className={cx(inputClass, "resize-y leading-relaxed")}
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="post-focus_keyword" label="Focus keyword" hint="The main phrase you want this post to rank for.">
                  <input
                    id="post-focus_keyword"
                    value={form.focus_keyword}
                    onChange={(e) => set("focus_keyword", e.target.value)}
                    placeholder="e.g. San Diego event production"
                    aria-describedby="post-focus_keyword-hint"
                    className={inputClass}
                  />
                </Field>
                <Field
                  id="post-canonical_url"
                  label="Canonical URL"
                  error={errors.canonical_url}
                  hint="Only if this post was first published elsewhere."
                >
                  <input
                    id="post-canonical_url"
                    type="url"
                    inputMode="url"
                    value={form.canonical_url ?? ""}
                    onChange={(e) => set("canonical_url", e.target.value.trim() ? e.target.value : null)}
                    placeholder={liveUrl}
                    aria-invalid={!!errors.canonical_url || undefined}
                    aria-describedby={errors.canonical_url ? "post-canonical_url-error" : "post-canonical_url-hint"}
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field
                id="post-og_image_url"
                label="Social share image"
                error={errors.og_image_url}
                hint="1200 × 630 works best. Falls back to the cover image."
              >
                <ImageField
                  id="post-og_image_url"
                  value={form.og_image_url}
                  onChange={(url) => set("og_image_url", url)}
                  fallbackUrl={form.cover_image_url}
                  fallbackLabel="Using cover image"
                  invalid={!!errors.og_image_url}
                  describedBy={errors.og_image_url ? "post-og_image_url-error" : "post-og_image_url-hint"}
                />
              </Field>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/10 bg-white p-4">
                <input
                  type="checkbox"
                  checked={form.noindex}
                  onChange={(e) => set("noindex", e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-terracotta"
                />
                <span>
                  <span className="block text-[14px] font-medium">Hide from search engines (noindex)</span>
                  <span className="block text-[12.5px] text-charcoal/50">
                    The post stays public but asks Google not to list it, and it&apos;s left out of the sitemap.
                  </span>
                </span>
              </label>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="flex min-w-0 flex-col gap-6">
          <Card title="Publishing">
            <div className="flex flex-col gap-5">
              <Field
                id="post-published_at"
                label="Publish date"
                error={errors.published_at}
                hint={
                  isFuture
                    ? "In the future: the post goes live automatically at this time."
                    : "Leave empty to use the moment you publish. Pick a future time to schedule."
                }
              >
                {mounted ? (
                  <div className="flex gap-2">
                    <input
                      id="post-published_at"
                      type="datetime-local"
                      value={isoToLocalInput(form.published_at)}
                      onChange={(e) => set("published_at", localInputToIso(e.target.value))}
                      aria-describedby={errors.published_at ? "post-published_at-error" : "post-published_at-hint"}
                      className={cx(inputClass, "min-w-0 text-[13.5px]")}
                    />
                    <button
                      type="button"
                      onClick={() => set("published_at", new Date().toISOString())}
                      className="shrink-0 rounded-lg border border-charcoal/15 bg-white px-3 text-[12.5px] font-medium hover:border-charcoal/30"
                    >
                      Now
                    </button>
                  </div>
                ) : (
                  <div className={cx(inputClass, "h-[42px]")} aria-hidden />
                )}
              </Field>

              {id && state === "published" && (
                <a
                  href={`/blog/${savedSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-terracotta hover:underline"
                >
                  View live <ArrowSquareOut size={14} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}

              {id && (
                <div className="border-t border-charcoal/10 pt-4">
                  <DeletePostButton id={id} title={form.title} redirectTo="/admin/posts" variant="text" />
                </div>
              )}
            </div>
          </Card>

          <Card title="SEO checklist">
            <div className="flex flex-col gap-5">
              <SeoScore score={score} />
              <SeoChecklist checks={checks} />
            </div>
          </Card>

          <Card title="Cover image">
            <div className="flex flex-col gap-4">
              <ImageField
                id="post-cover_image_url"
                value={form.cover_image_url}
                onChange={(url) => set("cover_image_url", url)}
                invalid={!!errors.cover_image_url}
                onUploaded={(name) => {
                  if (!form.cover_image_alt.trim()) set("cover_image_alt", altFromFilename(name));
                }}
              />
              {errors.cover_image_url && (
                <p role="alert" className="text-[12.5px] text-red-800">
                  {errors.cover_image_url}
                </p>
              )}
              {form.cover_image_url && (
                <Field
                  id="post-cover_image_alt"
                  label="Alt text (required)"
                  error={errors.cover_image_alt}
                  hint="Describe what's in the image."
                >
                  <input
                    id="post-cover_image_alt"
                    value={form.cover_image_alt}
                    onChange={(e) => set("cover_image_alt", e.target.value)}
                    required
                    aria-invalid={!!errors.cover_image_alt || undefined}
                    aria-describedby={errors.cover_image_alt ? "post-cover_image_alt-error" : "post-cover_image_alt-hint"}
                    className={inputClass}
                  />
                </Field>
              )}
            </div>
          </Card>

          <Card title="Details">
            <div className="flex flex-col gap-5">
              <Field id="post-tags" label="Tags" hint="Press Enter or comma to add.">
                <TagInput
                  id="post-tags"
                  value={form.tags}
                  onChange={(tags) => set("tags", tags)}
                  describedBy="post-tags-hint"
                />
              </Field>
              <Field id="post-author_name" label="Author">
                <input
                  id="post-author_name"
                  value={form.author_name}
                  onChange={(e) => set("author_name", e.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
