"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { deletePost } from "@/lib/cms/admin/post-actions";
import { ConfirmDialog } from "./ConfirmDialog";
import { cx } from "./ui";

export function DeletePostButton({
  id,
  title,
  redirectTo,
  variant = "icon",
}: {
  id: string;
  title: string;
  /** Navigate here after deleting (e.g. from the editor). */
  redirectTo?: string;
  variant?: "icon" | "text";
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function confirm() {
    startTransition(async () => {
      const result = await deletePost(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Post deleted.");
      setOpen(false);
      if (redirectTo) router.replace(redirectTo);
      else router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={variant === "icon" ? `Delete “${title}”` : undefined}
        className={cx(
          "inline-flex items-center gap-2 rounded-full text-charcoal/55 transition-colors hover:bg-red-50 hover:text-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta",
          variant === "icon" ? "p-2" : "px-3 py-2 text-[13px] font-medium"
        )}
      >
        <Trash size={17} />
        {variant === "text" && "Delete post"}
      </button>
      <ConfirmDialog
        open={open}
        pending={pending}
        title="Delete this post?"
        description={
          <>
            <strong className="font-semibold text-charcoal">{title || "Untitled"}</strong> will be removed
            permanently, and its page will stop working. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete post"
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
