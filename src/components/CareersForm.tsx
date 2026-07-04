"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Paperclip } from "@phosphor-icons/react/dist/ssr";

/**
 * Client-side bot check: honeypot field + arithmetic challenge.
 * For production, wire Cloudflare Turnstile or reCAPTCHA on the server route.
 */
export function CareersForm() {
  const [submitting, setSubmitting] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const challenge = useMemo(() => {
    const a = Math.floor(Math.random() * 8) + 1;
    const b = Math.floor(Math.random() * 8) + 1;
    return { a, b };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot: real users never fill this hidden field.
    if (data.get("company_website")) return;

    if (Number(data.get("verify")) !== challenge.a + challenge.b) {
      toast.error("That answer doesn't look right. Mind trying again?");
      return;
    }
    if (!fileRef.current?.files?.length) {
      toast.error("Please attach your resume before sending.");
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success("Thank you, your application is in. We'll be in touch.");
    setSubmitting(false);
    setFileName(null);
    form.reset();
  }

  const inputCls =
    "border-b border-charcoal/25 bg-transparent py-2 text-charcoal focus:border-terracotta focus:outline-none";
  const labelCls =
    "text-[13px] font-medium uppercase tracking-[0.1em] text-charcoal/70";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="c-name" className={labelCls}>
            Name
          </label>
          <input id="c-name" name="name" type="text" required className={inputCls} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="c-email" className={labelCls}>
            Email
          </label>
          <input id="c-email" name="email" type="email" required className={inputCls} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="c-craft" className={labelCls}>
          Your craft
        </label>
        <select id="c-craft" name="craft" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Choose one
          </option>
          <option>Photography</option>
          <option>Videography</option>
          <option>Content & Copy</option>
          <option>Marketing & Strategy</option>
          <option>Design & Web</option>
          <option>Events & Production</option>
          <option>Something else</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="c-message" className={labelCls}>
          Tell us about yourself
        </label>
        <textarea
          id="c-message"
          name="message"
          required
          rows={3}
          className={`${inputCls} resize-none`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className={labelCls}>Resume</span>
        <label
          htmlFor="c-resume"
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-charcoal/25 px-5 py-4 text-sm text-charcoal/60 transition-colors hover:border-terracotta hover:text-terracotta"
        >
          <Paperclip size={18} weight="light" />
          {fileName ?? "Attach your resume (PDF or Word)"}
        </label>
        <input
          id="c-resume"
          ref={fileRef}
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx"
          className="sr-only"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="c-verify" className={labelCls}>
          Quick check: what is {challenge.a} + {challenge.b}?
        </label>
        <input
          id="c-verify"
          name="verify"
          type="number"
          inputMode="numeric"
          required
          className={`${inputCls} max-w-[8rem]`}
        />
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: submitting ? 1 : 1.03 }}
        whileTap={{ scale: submitting ? 1 : 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
        className="mt-2 inline-flex items-center justify-center self-start rounded-full bg-terracotta px-8 py-3.5 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Send Application"}
      </motion.button>
    </form>
  );
}
