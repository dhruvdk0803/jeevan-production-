import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Mark } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { SetupScreen } from "@/components/admin/SetupScreen";
import { buttonClass } from "@/components/admin/ui";
import { getAdminSession } from "@/lib/cms/admin/auth";
import { logoutAction } from "@/lib/cms/admin/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

function safeNext(value: string | string[] | undefined) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login")
    ? next
    : "/admin";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const session = await getAdminSession();
  const next = safeNext(params.next);

  if (session.status === "unconfigured") return <SetupScreen />;
  if (session.status === "ok") redirect(next);

  return (
    <div className="grid min-h-full lg:grid-cols-[1fr_minmax(0,34rem)]">
      <div className="relative hidden overflow-hidden bg-charcoal lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="flex items-center gap-3 text-bone-white">
          <Mark tone="light" />
          <span className="font-serif text-sm tracking-[0.14em]">JEEVAN PRODUCTIONS</span>
        </div>
        <div className="max-w-md">
          <p className="font-serif text-4xl leading-tight text-bone-white">
            Stories worth telling, <em className="text-terracotta">told well.</em>
          </p>
          <p className="mt-4 text-[14px] leading-relaxed text-bone-white/55">
            Write and publish to the Journal, tune how every page appears in search, and keep the
            site&apos;s details current.
          </p>
        </div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-bone-white/35">
          Media · Marketing · Events
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Mark />
            <span className="font-serif text-sm tracking-[0.14em]">JEEVAN ADMIN</span>
          </div>
          <h1 className="font-serif text-3xl">Sign in</h1>
          <p className="mb-8 mt-2 text-[14px] text-charcoal/60">Studio admin for jeevanproductions.com</p>

          {session.status === "forbidden" ? (
            <div className="flex flex-col gap-5">
              <div
                role="alert"
                className="rounded-lg border border-red-800/20 bg-red-50 px-4 py-3.5 text-[13.5px] leading-relaxed text-red-900"
              >
                <strong className="block font-semibold">Not authorized</strong>
                You&apos;re signed in as {session.user.email}, but this account isn&apos;t an admin. Ask an
                existing admin to add you to <code>public.admins</code>.
              </div>
              <form action={logoutAction}>
                <button type="submit" className={`${buttonClass.dark} w-full py-3`}>
                  Sign out and use another account
                </button>
              </form>
            </div>
          ) : (
            <LoginForm
              next={next}
              initialError={
                params.error === "unauthorized"
                  ? "This account isn't authorized to use the admin."
                  : null
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
