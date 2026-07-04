"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { ChatCircle, X } from "@phosphor-icons/react/dist/ssr";
import { ContactForm } from "./Contact";

/** Mobile-only floating trigger that opens a Vaul quick-contact bottom sheet. */
export function QuickContact() {
  const [open, setOpen] = useState(false);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button
          aria-label="Quick contact"
          className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-terracotta p-3.5 text-bone-white shadow-[0_16px_40px_-12px_rgba(194,110,74,0.6)] active:scale-95 md:hidden"
        >
          <ChatCircle size={24} weight="light" />
        </button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-charcoal/40 backdrop-blur-[1px]" />
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-3xl bg-bone-white px-6 pb-10 pt-4 outline-none"
        >
          <Drawer.Title className="sr-only">Quick contact</Drawer.Title>
          <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-charcoal/15" />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-6 top-6 text-charcoal/60"
          >
            <X size={20} weight="light" />
          </button>

          <p className="font-serif text-2xl text-charcoal">
            Say hello<span className="text-terracotta">.</span>
          </p>
          <p className="mt-1 mb-6 text-sm text-charcoal/60">
            We&apos;ll follow up within a couple of days.
          </p>
          <ContactForm compact />
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
