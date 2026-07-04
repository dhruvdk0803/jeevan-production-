"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Reveal } from "./Reveal";

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    toast.success("Thanks for reaching out. We'll be in touch soon.");
    setSubmitting(false);
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-name"
          className="text-[13px] font-medium uppercase tracking-[0.1em] text-charcoal/70"
        >
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          className="border-b border-charcoal/25 bg-transparent py-2 text-charcoal focus:border-terracotta focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-email"
          className="text-[13px] font-medium uppercase tracking-[0.1em] text-charcoal/70"
        >
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          className="border-b border-charcoal/25 bg-transparent py-2 text-charcoal focus:border-terracotta focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-message"
          className="text-[13px] font-medium uppercase tracking-[0.1em] text-charcoal/70"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={compact ? 2 : 3}
          className="resize-none border-b border-charcoal/25 bg-transparent py-2 text-charcoal focus:border-terracotta focus:outline-none"
        />
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: submitting ? 1 : 1.03 }}
        whileTap={{ scale: submitting ? 1 : 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
        className="mt-2 inline-flex items-center justify-center rounded-full bg-terracotta px-8 py-3.5 text-[13px] font-medium uppercase tracking-[0.14em] text-bone-white disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Send It Over"}
      </motion.button>
    </form>
  );
}

export function Contact() {
  return (
    <section id="contact" className="bg-bone-white py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        <Reveal>
          <p className="max-w-sm text-[15px] leading-relaxed text-charcoal/70">
            Tell us a bit about what you&apos;re working on, and we&apos;ll
            follow up within a couple of days. We&apos;d love to have you
            join us.
          </p>

          <dl className="mt-10 flex flex-col gap-4 text-sm text-charcoal/70">
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.16em] text-charcoal/45">
                Email
              </dt>
              <dd className="mt-1">
                <a
                  href="mailto:Team@JeevanProductions.com"
                  className="transition-colors hover:text-terracotta"
                >
                  Team@JeevanProductions.com
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.16em] text-charcoal/45">
                San Diego / Los Angeles
              </dt>
              <dd className="mt-1">
                <a href="tel:+13103630288" className="transition-colors hover:text-terracotta">
                  (310) 363-0288
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-medium uppercase tracking-[0.16em] text-charcoal/45">
                Kansas City
              </dt>
              <dd className="mt-1">
                <a href="tel:+18169746089" className="transition-colors hover:text-terracotta">
                  (816) 974-6089
                </a>
              </dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
