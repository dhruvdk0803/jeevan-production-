"use client";

import { useState } from "react";
import { ArrowSquareOut } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { PageSeo } from "@/lib/cms/types";
import { savePageSeo } from "@/lib/cms/admin/seo-actions";
import { SEO_LIMITS, type PageSeoInput } from "@/lib/cms/admin/shared";
import { ImageField } from "./ImageField";
import { SerpPreview } from "./SerpPreview";
import { useUnsavedChanges } from "./useUnsavedChanges";
import { Button, Card, CharCounter, Field, cx, inputClass } from "./ui";

type Route = { path: string; label: string };

const toInput = (path: string, row?: PageSeo): PageSeoInput => ({
  path,
  title: row?.title ?? "",
  description: row?.description ?? "",
  og_image_url: row?.og_image_url ?? null,
  noindex: row?.noindex ?? false,
});

const same = (a: PageSeoInput, b: PageSeoInput) => JSON.stringify(a) === JSON.stringify(b);

export function PageSeoEditor({
  routes,
  rows,
  siteUrl,
  siteName,
  defaultOgImage,
}: {
  routes: Route[];
  rows: PageSeo[];
  siteUrl: string;
  siteName: string;
  defaultOgImage: string | null;
}) {
  const initial = () =>
    Object.fromEntries(routes.map((r) => [r.path, toInput(r.path, rows.find((x) => x.path === r.path))]));
  const [saved, setSaved] = useState<Record<string, PageSeoInput>>(initial);
  const [drafts, setDrafts] = useState<Record<string, PageSeoInput>>(initial);
  const [active, setActive] = useState(routes[0]?.path ?? "/");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const current = drafts[active];
  const route = routes.find((r) => r.path === active);
  const dirtyPaths = routes.filter((r) => !same(drafts[r.path], saved[r.path])).map((r) => r.path);
  useUnsavedChanges(dirtyPaths.length > 0);

  function update<K extends keyof PageSeoInput>(key: K, value: PageSeoInput[K]) {
    setDrafts((d) => ({ ...d, [active]: { ...d[active], [key]: value } }));
    if (errors[key]) setErrors({});
  }

  async function save() {
    setSaving(true);
    try {
      const result = await savePageSeo(current);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      const next = toInput(active, result.data);
      setSaved((s) => ({ ...s, [active]: next }));
      setDrafts((d) => ({ ...d, [active]: next }));
      setErrors({});
      toast.success(`${route?.label ?? active} SEO saved.`);
    } catch {
      toast.error("Couldn't reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!current || !route) return null;
  const titleForPreview = current.title.trim() || `${route.label} — built-in title`;

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Pages" className="lg:sticky lg:top-4 lg:self-start">
        <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
          {routes.map((r) => {
            const isActive = r.path === active;
            const dirty = dirtyPaths.includes(r.path);
            const customised = Boolean(saved[r.path].title || saved[r.path].description || saved[r.path].og_image_url || saved[r.path].noindex);
            return (
              <li key={r.path} className="shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActive(r.path);
                    setErrors({});
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cx(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta",
                    isActive ? "bg-charcoal text-bone-white" : "hover:bg-charcoal/[0.05]"
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-medium">{r.label}</span>
                    <span className={cx("block truncate text-[12px]", isActive ? "text-bone-white/55" : "text-charcoal/45")}>
                      {r.path}
                    </span>
                  </span>
                  {dirty ? (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-soft-gold" aria-label="Unsaved changes" />
                  ) : customised ? (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-sage" aria-label="Customised" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <Card
        title={route.label}
        description={
          <>
            Overrides for{" "}
            <a
              href={route.path}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-terracotta hover:underline"
            >
              {route.path} <ArrowSquareOut size={12} />
            </a>
            . Leave a field empty to keep the page&apos;s built-in value.
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <SerpPreview
            siteName={siteName}
            url={`${siteUrl}${route.path === "/" ? "" : route.path}`}
            title={`${titleForPreview} | ${siteName}`}
            description={current.description}
          />

          <Field
            id="seo-title"
            label="Title"
            hint={`“ | ${siteName}” is appended automatically.`}
            aside={<CharCounter value={current.title} max={SEO_LIMITS.titleMax} min={SEO_LIMITS.titleMin} />}
          >
            <input
              id="seo-title"
              value={current.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Built-in title"
              aria-describedby="seo-title-hint"
              className={inputClass}
            />
          </Field>

          <Field
            id="seo-description"
            label="Meta description"
            hint={`Aim for ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax} characters.`}
            aside={
              <CharCounter
                value={current.description}
                max={SEO_LIMITS.descriptionMax}
                min={SEO_LIMITS.descriptionMin}
              />
            }
          >
            <textarea
              id="seo-description"
              rows={3}
              value={current.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Built-in description"
              aria-describedby="seo-description-hint"
              className={cx(inputClass, "resize-y leading-relaxed")}
            />
          </Field>

          <Field
            id="seo-og"
            label="Social share image"
            error={errors.og_image_url}
            hint="1200 × 630 works best. Falls back to the site default."
          >
            <ImageField
              key={active}
              id="seo-og"
              folder="site"
              value={current.og_image_url}
              onChange={(url) => update("og_image_url", url)}
              fallbackUrl={defaultOgImage}
              fallbackLabel="Using site default"
              invalid={!!errors.og_image_url}
              describedBy={errors.og_image_url ? "seo-og-error" : "seo-og-hint"}
            />
          </Field>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/10 bg-white p-4">
            <input
              type="checkbox"
              checked={current.noindex}
              onChange={(e) => update("noindex", e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-terracotta"
            />
            <span>
              <span className="block text-[14px] font-medium">Hide from search engines (noindex)</span>
              <span className="block text-[12.5px] text-charcoal/50">
                Rarely needed for main pages. Use for pages you don&apos;t want listed in Google.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-charcoal/10 pt-5">
            {!same(current, saved[active]) && (
              <Button variant="ghost" onClick={() => setDrafts((d) => ({ ...d, [active]: saved[active] }))} disabled={saving}>
                Discard changes
              </Button>
            )}
            <Button onClick={() => void save()} disabled={saving || same(current, saved[active])}>
              {saving ? "Saving…" : "Save page SEO"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
