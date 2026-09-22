function truncate(text: string, max: number) {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()} …`;
}

/** Approximation of a Google desktop result, for previewing title/description. */
export function SerpPreview({
  siteName,
  url,
  title,
  description,
  date,
}: {
  siteName: string;
  url: string;
  title: string;
  description: string;
  date?: string | null;
}) {
  let host = url;
  let crumbs: string[] = [];
  try {
    const u = new URL(url);
    host = u.host.replace(/^www\./, "");
    crumbs = u.pathname.split("/").filter(Boolean);
  } catch {
    // keep raw
  }

  return (
    <figure aria-label="Google search result preview" className="rounded-xl border border-charcoal/10 bg-white p-4 sm:p-5">
      <div className="max-w-[600px]" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#dadce0] bg-[#f1f3f4] font-serif text-[11px] text-terracotta"
          >
            JP
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[14px] text-[#202124]">{siteName}</p>
            <p className="truncate text-[12px] text-[#4d5156]">
              {`https://${host}`}
              {crumbs.map((c) => ` › ${c}`).join("")}
            </p>
          </div>
        </div>
        <p className="mt-2 truncate text-[20px] leading-[1.3] text-[#1a0dab]">
          {title.trim() ? truncate(title, 60) : <span className="text-[#70757a]">Add a title</span>}
        </p>
        <p className="mt-1 line-clamp-2 text-[14px] leading-[1.58] text-[#4d5156]">
          {date && <span className="text-[#70757a]">{date} — </span>}
          {description.trim() ? (
            truncate(description, 160)
          ) : (
            <span className="text-[#70757a]">
              No description set. Google will pick text from the page.
            </span>
          )}
        </p>
      </div>
      <figcaption className="mt-3 text-[11.5px] text-charcoal/40">
        Preview only. Google may rewrite titles and descriptions.
      </figcaption>
    </figure>
  );
}
