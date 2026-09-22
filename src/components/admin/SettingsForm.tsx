"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { SiteSettings } from "@/lib/cms/types";
import { saveSettings } from "@/lib/cms/admin/settings-actions";
import { SEO_LIMITS, type SettingsInput } from "@/lib/cms/admin/shared";
import { ImageField } from "./ImageField";
import { SerpPreview } from "./SerpPreview";
import { TagInput } from "./TagInput";
import { useUnsavedChanges } from "./useUnsavedChanges";
import { Button, Card, CharCounter, Field, cx, inputClass } from "./ui";

const toInput = (s: SiteSettings): SettingsInput => ({
  site_name: s.site_name,
  default_title: s.default_title,
  default_description: s.default_description,
  default_og_image_url: s.default_og_image_url,
  keywords: s.keywords ?? [],
  twitter_handle: s.twitter_handle,
  instagram_url: s.instagram_url,
  linkedin_url: s.linkedin_url,
  contact_email: s.contact_email,
  contact_phone: s.contact_phone,
  google_site_verification: s.google_site_verification,
});

type TextKey = Exclude<keyof SettingsInput, "keywords" | "default_og_image_url">;

export function SettingsForm({ settings, siteUrl }: { settings: SiteSettings; siteUrl: string }) {
  const [form, setForm] = useState<SettingsInput>(() => toInput(settings));
  const [saved, setSaved] = useState<SettingsInput>(() => toInput(settings));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  useUnsavedChanges(dirty);

  function set<K extends keyof SettingsInput>(key: K, value: SettingsInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  const text = (key: TextKey, props: React.ComponentProps<"input"> = {}) => (
    <input
      id={`settings-${key}`}
      value={form[key]}
      onChange={(e) => set(key, e.target.value)}
      aria-invalid={!!errors[key] || undefined}
      aria-describedby={errors[key] ? `settings-${key}-error` : `settings-${key}-hint`}
      className={inputClass}
      {...props}
    />
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await saveSettings(form);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        const first = Object.keys(result.fieldErrors ?? {})[0];
        if (first) document.getElementById(`settings-${first}`)?.focus();
        return;
      }
      // Mirror server-side normalisation (e.g. "@" prefix) on the next load; keep what's shown now.
      setSaved(form);
      setErrors({});
      toast.success("Settings saved. The whole site has been refreshed.");
    } catch {
      toast.error("Couldn't reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <Card title="Brand & defaults" description="Used wherever a page doesn't set its own title, description or share image.">
        <div className="flex flex-col gap-6">
          <Field id="settings-site_name" label="Site name" error={errors.site_name} hint="Appended to page titles, e.g. “About | Jeevan Productions”.">
            {text("site_name", { required: true })}
          </Field>
          <Field
            id="settings-default_title"
            label="Default title"
            error={errors.default_title}
            hint="The home page and fallback title."
            aside={<CharCounter value={form.default_title} max={SEO_LIMITS.titleMax} min={SEO_LIMITS.titleMin} />}
          >
            {text("default_title", { required: true })}
          </Field>
          <Field
            id="settings-default_description"
            label="Default description"
            hint={`Aim for ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax} characters.`}
            aside={
              <CharCounter value={form.default_description} max={SEO_LIMITS.descriptionMax} min={SEO_LIMITS.descriptionMin} />
            }
          >
            <textarea
              id="settings-default_description"
              rows={3}
              value={form.default_description}
              onChange={(e) => set("default_description", e.target.value)}
              aria-describedby="settings-default_description-hint"
              className={cx(inputClass, "resize-y leading-relaxed")}
            />
          </Field>
          <SerpPreview siteName={form.site_name} url={siteUrl} title={form.default_title} description={form.default_description} />
          <Field id="settings-keywords" label="Keywords" hint="Press Enter or comma to add. Minor signal for search engines.">
            <TagInput
              id="settings-keywords"
              value={form.keywords}
              onChange={(k) => set("keywords", k)}
              max={40}
              describedBy="settings-keywords-hint"
            />
          </Field>
          <Field
            id="settings-default_og_image_url"
            label="Default social share image"
            error={errors.default_og_image_url}
            hint="1200 × 630 JPG or PNG. Shown when a page has no image of its own."
          >
            <ImageField
              id="settings-default_og_image_url"
              folder="site"
              value={form.default_og_image_url}
              onChange={(url) => set("default_og_image_url", url)}
              invalid={!!errors.default_og_image_url}
              describedBy={errors.default_og_image_url ? "settings-default_og_image_url-error" : "settings-default_og_image_url-hint"}
            />
          </Field>
        </div>
      </Card>

      <Card title="Social profiles">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="settings-twitter_handle" label="X / Twitter handle" error={errors.twitter_handle} hint="e.g. @jeevanproductions">
            {text("twitter_handle", { placeholder: "@handle", autoCapitalize: "off", spellCheck: false })}
          </Field>
          <Field id="settings-instagram_url" label="Instagram URL" error={errors.instagram_url} hint="Full profile URL.">
            {text("instagram_url", { type: "url", inputMode: "url", placeholder: "https://instagram.com/…" })}
          </Field>
          <Field id="settings-linkedin_url" label="LinkedIn URL" error={errors.linkedin_url} hint="Full company page URL.">
            {text("linkedin_url", { type: "url", inputMode: "url", placeholder: "https://linkedin.com/company/…" })}
          </Field>
        </div>
      </Card>

      <Card title="Contact">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="settings-contact_email" label="Email" error={errors.contact_email} hint="Public contact address.">
            {text("contact_email", { type: "email", inputMode: "email", autoComplete: "off" })}
          </Field>
          <Field id="settings-contact_phone" label="Phone" hint="As it should be displayed.">
            {text("contact_phone", { type: "tel", inputMode: "tel" })}
          </Field>
        </div>
      </Card>

      <Card title="Verification">
        <Field
          id="settings-google_site_verification"
          label="Google Search Console verification"
          hint="Paste the content value or the whole <meta> tag from Search Console's HTML-tag method."
        >
          {text("google_site_verification", { spellCheck: false, autoCapitalize: "off" })}
        </Field>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-charcoal/10 bg-bone-white/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <span aria-live="polite" className={cx("mr-auto text-[12.5px]", dirty ? "text-[#8a6a1f]" : "text-charcoal/45")}>
          {dirty ? "Unsaved changes" : "All changes saved"}
        </span>
        {dirty && (
          <Button
            variant="ghost"
            onClick={() => {
              setForm(saved);
              setErrors({});
            }}
            disabled={saving}
          >
            Discard
          </Button>
        )}
        <Button type="submit" disabled={saving || !dirty}>
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
