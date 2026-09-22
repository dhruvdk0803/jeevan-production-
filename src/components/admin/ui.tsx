import type { ComponentProps, ReactNode } from "react";

/**
 * Presentational primitives for the admin. No hooks, so they work in both
 * Server and Client Components.
 */

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const inputClass =
  "w-full rounded-lg border border-charcoal/15 bg-white px-3.5 py-2.5 text-[14.5px] text-charcoal placeholder:text-charcoal/35 transition-colors hover:border-charcoal/25 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-red-700/60 aria-[invalid=true]:ring-red-700/10";

export const labelClass =
  "text-[11.5px] font-semibold uppercase tracking-[0.12em] text-charcoal/60";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-[0.1em] transition-[background-color,color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-bone-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55";

export const buttonClass = {
  primary: `${buttonBase} bg-terracotta text-bone-white hover:bg-[#ad5f3e]`,
  dark: `${buttonBase} bg-charcoal text-bone-white hover:bg-black`,
  secondary: `${buttonBase} border border-charcoal/20 bg-white text-charcoal hover:border-charcoal/40`,
  ghost: `${buttonBase} text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal`,
  danger: `${buttonBase} bg-red-800 text-white hover:bg-red-900`,
} as const;

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttonClass }) {
  return <button type="button" className={cx(buttonClass[variant], className)} {...props} />;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-3xl text-charcoal sm:text-[2.15rem]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-charcoal/60">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("rounded-2xl border border-charcoal/10 bg-[#fbf9f5] p-5 sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="font-serif text-lg text-charcoal">{title}</h2>}
            {description && <p className="mt-1 text-[13px] leading-relaxed text-charcoal/55">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  aside,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[12.5px] text-red-800">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[12.5px] leading-relaxed text-charcoal/50">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export type BadgeTone = "published" | "scheduled" | "draft" | "neutral";

const badgeTones: Record<BadgeTone, string> = {
  published: "bg-sage/25 text-[#4b5a42] ring-sage/60",
  scheduled: "bg-soft-gold/20 text-[#7a5f22] ring-soft-gold/60",
  draft: "bg-charcoal/[0.06] text-charcoal/65 ring-charcoal/15",
  neutral: "bg-charcoal/[0.06] text-charcoal/65 ring-charcoal/15",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ring-1 ring-inset",
        badgeTones[tone]
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" | "scheduled" }) {
  return <Badge tone={status}>{status === "published" ? "Published" : status === "scheduled" ? "Scheduled" : "Draft"}</Badge>;
}

export function CharCounter({
  value,
  max,
  min,
}: {
  value: string;
  max: number;
  min?: number;
}) {
  const n = value.trim().length;
  const over = n > max;
  const under = min !== undefined && n > 0 && n < min;
  return (
    <span
      aria-live="polite"
      className={cx(
        "text-[12px] tabular-nums",
        over ? "font-semibold text-red-800" : under ? "text-[#8a6a1f]" : "text-charcoal/45"
      )}
    >
      {n} / {max}
      {over ? " · too long" : under ? " · a bit short" : ""}
    </span>
  );
}

export function formatDate(iso: string | null, withTime = false) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  }).format(new Date(iso));
}
