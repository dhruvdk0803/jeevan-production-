"use client";

import { buttonClass } from "@/components/admin/ui";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="py-20 text-center">
      <h1 className="font-serif text-3xl">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-[14.5px] text-charcoal/60">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <button type="button" onClick={reset} className={`${buttonClass.secondary} mt-6`}>
        Try again
      </button>
    </div>
  );
}
