import { Mark } from "@/components/Logo";

const codeClass =
  "block overflow-x-auto whitespace-pre rounded-lg bg-charcoal px-4 py-3 font-mono text-[12.5px] leading-relaxed text-bone-white";

/** Shown in place of the admin when the Supabase env vars aren't set. */
export function SetupScreen() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14 sm:py-20">
      <div className="mb-8 flex items-center gap-3">
        <Mark />
        <span className="font-serif text-sm tracking-[0.14em]">JEEVAN ADMIN</span>
      </div>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
        Setup required
      </p>
      <h1 className="font-serif text-3xl sm:text-4xl">Connect the CMS to Supabase</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-charcoal/65">
        The admin stores posts, page SEO and site settings in Supabase. It isn&apos;t configured on this
        deployment yet. The public site keeps working with its built-in defaults in the meantime.
      </p>

      <ol className="mt-10 flex flex-col gap-8">
        <li>
          <h2 className="font-serif text-xl">1. Add the environment variables</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal/65">
            From your Supabase project&apos;s <strong>Project Settings → API</strong>, set these in{" "}
            <code className="rounded bg-charcoal/[0.07] px-1">.env.local</code> (and in your host&apos;s
            environment settings). See <code className="rounded bg-charcoal/[0.07] px-1">.env.example</code>.
          </p>
          <code className={`${codeClass} mt-3`}>
            {`NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=https://jeevanproductions.com`}
          </code>
        </li>
        <li>
          <h2 className="font-serif text-xl">2. Run the database migration</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal/65">
            Paste <code className="rounded bg-charcoal/[0.07] px-1">supabase/migrations/0001_cms.sql</code> into
            the Supabase SQL editor and run it (or use <code className="rounded bg-charcoal/[0.07] px-1">supabase db push</code>).
            It creates the tables, row-level security and the public <code className="rounded bg-charcoal/[0.07] px-1">media</code> storage bucket.
          </p>
        </li>
        <li>
          <h2 className="font-serif text-xl">3. Create an admin</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal/65">
            Add a user under <strong>Authentication → Users</strong> (email + password), then grant admin
            access in the SQL editor:
          </p>
          <code className={`${codeClass} mt-3`}>
            {`insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';`}
          </code>
        </li>
        <li>
          <h2 className="font-serif text-xl">4. Restart and sign in</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-charcoal/65">
            Restart the dev server (or redeploy) so the variables load, then return to{" "}
            <code className="rounded bg-charcoal/[0.07] px-1">/admin</code>.
          </p>
        </li>
      </ol>
    </div>
  );
}
