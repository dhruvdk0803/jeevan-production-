import Link from "next/link";
import { buttonClass } from "@/components/admin/ui";

export default function PostNotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">404</p>
      <h1 className="mt-2 font-serif text-3xl">Post not found</h1>
      <p className="mt-2 text-[14.5px] text-charcoal/60">It may have been deleted.</p>
      <Link href="/admin/posts" className={`${buttonClass.secondary} mt-6`}>
        Back to posts
      </Link>
    </div>
  );
}
