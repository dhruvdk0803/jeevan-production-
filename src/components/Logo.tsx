type MarkProps = {
  className?: string;
  tone?: "dark" | "light";
};

export function Mark({ className = "", tone = "dark" }: MarkProps) {
  const border = tone === "light" ? "border-bone-white/50" : "border-terracotta/40";
  return (
    <span
      aria-hidden
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-[13px] tracking-tight text-terracotta ${border} ${className}`}
    >
      JP
    </span>
  );
}

type WordmarkProps = {
  className?: string;
  tone?: "dark" | "light";
};

export function Wordmark({ className = "", tone = "dark" }: WordmarkProps) {
  const first = tone === "light" ? "text-bone-white" : "text-charcoal";
  return (
    <span className={`font-serif tracking-[0.08em] ${className}`}>
      <span className={first}>JEEVAN </span>
      <span className="text-terracotta">PRODUCTIONS</span>
    </span>
  );
}

export function ServiceLockup({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-sans text-[12px] font-medium uppercase tracking-[0.28em] text-charcoal/60 ${className}`}
    >
      Media <span className="text-terracotta">·</span> Marketing{" "}
      <span className="text-terracotta">·</span> Events
    </span>
  );
}
