export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="h-3 w-24 rounded bg-charcoal/10" />
      <div className="mt-4 h-9 w-64 rounded bg-charcoal/10" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="h-32 rounded-2xl bg-charcoal/[0.06]" />
        <div className="h-32 rounded-2xl bg-charcoal/[0.06]" />
        <div className="h-32 rounded-2xl bg-charcoal/[0.06]" />
      </div>
      <div className="mt-8 h-64 rounded-2xl bg-charcoal/[0.06]" />
    </div>
  );
}
