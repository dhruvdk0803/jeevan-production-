import { CheckCircle, WarningCircle, XCircle } from "@phosphor-icons/react";
import type { SeoCheck } from "@/lib/cms/admin/seo-checks";
import { cx } from "./ui";

const ICONS = {
  pass: { Icon: CheckCircle, className: "text-[#5b6d50]", label: "Pass" },
  warn: { Icon: WarningCircle, className: "text-[#a07a26]", label: "Needs attention" },
  fail: { Icon: XCircle, className: "text-red-800", label: "Missing" },
} as const;

export function SeoScore({ score }: { score: number }) {
  const tone = score >= 80 ? "text-[#5b6d50]" : score >= 50 ? "text-[#a07a26]" : "text-red-800";
  const bar = score >= 80 ? "bg-sage" : score >= 50 ? "bg-soft-gold" : "bg-red-700/70";
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-charcoal/60">SEO score</span>
        <span className={cx("font-serif text-2xl tabular-nums", tone)}>
          {score}
          <span className="text-sm text-charcoal/40">/100</span>
        </span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-charcoal/10"
        role="meter"
        aria-label="SEO score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div className={cx("h-full rounded-full transition-[width] duration-300", bar)} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

export function SeoChecklist({ checks }: { checks: SeoCheck[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {checks.map((c) => {
        const { Icon, className, label } = ICONS[c.state];
        return (
          <li key={c.id} className="flex gap-2.5">
            <Icon size={18} weight="fill" className={cx("mt-px shrink-0", className)} aria-label={label} />
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium leading-snug text-charcoal">{c.label}</p>
              <p className="text-[12.5px] leading-snug text-charcoal/50">{c.hint}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
