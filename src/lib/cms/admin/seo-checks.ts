import { SEO_LIMITS, toSlug } from "./shared";

/** Pure, client-safe SEO checklist for the post editor. */

export type CheckState = "pass" | "warn" | "fail";

export type SeoCheck = {
  id: string;
  label: string;
  state: CheckState;
  hint: string;
};

export type SeoCheckInput = {
  title: string;
  description: string;
  slug: string;
  keyword: string;
  html: string;
  coverUrl: string | null;
  coverAlt: string;
  /** Host of the public site, used to classify links as internal. */
  siteHost: string;
};

export function htmlToText(html: string) {
  return html
    .replace(/<(br|\/p|\/h[1-6]|\/li|\/blockquote|\/pre)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(html: string) {
  const text = htmlToText(html);
  return text ? text.split(" ").length : 0;
}

function firstParagraph(html: string) {
  const match = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return match ? htmlToText(match[1]) : "";
}

function classifyLinks(html: string, siteHost: string) {
  let internal = 0;
  let external = 0;
  for (const m of html.matchAll(/<a\s[^>]*href="([^"]*)"/gi)) {
    const href = m[1];
    if (/^https?:\/\//i.test(href)) {
      try {
        const host = new URL(href).host.replace(/^www\./, "");
        if (siteHost && host === siteHost.replace(/^www\./, "")) internal++;
        else external++;
      } catch {
        external++;
      }
    } else if (href.startsWith("/") || href.startsWith("#")) {
      internal++;
    }
  }
  return { internal, external };
}

const has = (haystack: string, needle: string) =>
  haystack.toLowerCase().includes(needle.toLowerCase());

export function runSeoChecks(input: SeoCheckInput): SeoCheck[] {
  const keyword = input.keyword.trim();
  const noKeyword: Pick<SeoCheck, "state" | "hint"> = {
    state: "warn",
    hint: "Set a focus keyword to check this.",
  };
  const checks: SeoCheck[] = [];

  const kw = (id: string, label: string, ok: boolean, hint: string) =>
    checks.push({
      id,
      label,
      ...(keyword ? { state: ok ? "pass" : "fail", hint: ok ? "Looks good." : hint } : noKeyword),
    });

  kw("kw-title", "Keyword in SEO title", has(input.title, keyword), "Work the keyword into the title, ideally near the start.");
  kw("kw-desc", "Keyword in meta description", has(input.description, keyword), "Mention the keyword in the description.");
  kw("kw-slug", "Keyword in URL slug", input.slug.includes(toSlug(keyword)), "Include the keyword in the slug.");
  kw("kw-intro", "Keyword in first paragraph", has(firstParagraph(input.html), keyword), "Use the keyword early in the opening paragraph.");

  const tLen = input.title.trim().length;
  checks.push({
    id: "title-length",
    label: "SEO title length",
    state: tLen === 0 ? "fail" : tLen > SEO_LIMITS.titleMax || tLen < SEO_LIMITS.titleMin ? "warn" : "pass",
    hint:
      tLen === 0
        ? "Add a title."
        : tLen > SEO_LIMITS.titleMax
          ? `${tLen} characters. Google truncates after about ${SEO_LIMITS.titleMax}.`
          : tLen < SEO_LIMITS.titleMin
            ? `${tLen} characters. A little short; aim for ${SEO_LIMITS.titleMin}–${SEO_LIMITS.titleMax}.`
            : `${tLen} characters.`,
  });

  const dLen = input.description.trim().length;
  checks.push({
    id: "desc-length",
    label: "Meta description length",
    state:
      dLen === 0 ? "fail" : dLen > SEO_LIMITS.descriptionMax || dLen < SEO_LIMITS.descriptionMin ? "warn" : "pass",
    hint:
      dLen === 0
        ? "Add a meta description (or an excerpt)."
        : dLen > SEO_LIMITS.descriptionMax
          ? `${dLen} characters. Google truncates after about ${SEO_LIMITS.descriptionMax}.`
          : dLen < SEO_LIMITS.descriptionMin
            ? `${dLen} characters. Aim for ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax}.`
            : `${dLen} characters.`,
  });

  checks.push({
    id: "cover-alt",
    label: "Cover image with alt text",
    state: !input.coverUrl ? "warn" : input.coverAlt.trim() ? "pass" : "fail",
    hint: !input.coverUrl
      ? "Add a cover image; it's also used for social sharing."
      : input.coverAlt.trim()
        ? "Looks good."
        : "Describe the cover image in the alt text.",
  });

  const h2 = (input.html.match(/<h2[\s>]/gi) ?? []).length;
  checks.push({
    id: "headings",
    label: "At least one H2 subheading",
    state: h2 > 0 ? "pass" : "warn",
    hint: h2 > 0 ? `${h2} subheading${h2 === 1 ? "" : "s"}.` : "Break the post up with H2 subheadings.",
  });

  const words = wordCount(input.html);
  checks.push({
    id: "length",
    label: "300+ words",
    state: words >= 300 ? "pass" : words >= 150 ? "warn" : "fail",
    hint: `${words} word${words === 1 ? "" : "s"}.`,
  });

  const links = classifyLinks(input.html, input.siteHost);
  checks.push({
    id: "links",
    label: "Internal and external links",
    state: links.internal && links.external ? "pass" : links.internal || links.external ? "warn" : "fail",
    hint:
      links.internal && links.external
        ? `${links.internal} internal, ${links.external} external.`
        : !links.internal && !links.external
          ? "Link to a related page on the site and to a credible outside source."
          : !links.internal
            ? "Add a link to another page on the site."
            : "Add a link to a credible outside source.",
  });

  return checks;
}

export function seoScore(checks: SeoCheck[]) {
  if (!checks.length) return 0;
  const points = checks.reduce((sum, c) => sum + (c.state === "pass" ? 1 : c.state === "warn" ? 0.5 : 0), 0);
  return Math.round((points / checks.length) * 100);
}
