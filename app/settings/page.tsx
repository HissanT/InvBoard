import Link from "next/link";
import { AlertTriangle, Database, KeyRound, ShieldCheck } from "lucide-react";

const envLines = [
  "NEXT_PUBLIC_SUPABASE_URL=...",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY=...",
  "GOOGLE_CSE_ID=...",
  "GOOGLE_API_KEY=...",
  "SERPAPI_KEY=..."
];

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-ink-950 px-6 py-8 text-cork-50">
      <div className="mx-auto max-w-4xl">
        <Link href="/boards" className="text-sm text-cork-300 hover:text-cork-100">
          Back to boards
        </Link>
        <h1 className="mt-3 text-3xl font-semibold">Settings and setup</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-cork-100/70">
          ChronoBoard works immediately in local demo mode. Add Supabase and image provider keys when you want cloud persistence and spoiler-aware image search.
        </p>

        <div className="mt-8 grid gap-4">
          <section className="rounded-lg border border-cork-300/15 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-cork-300" />
              <h2 className="text-lg font-semibold">Supabase</h2>
            </div>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-cork-100/72">
              <li>Create a Supabase project.</li>
              <li>Run `supabase/migrations/0001_initial_schema.sql` in the SQL editor or through Supabase CLI.</li>
              <li>Add the public URL and anon key to `.env.local`.</li>
              <li>Create a public Storage bucket named `board-images` if the migration did not create it.</li>
            </ol>
          </section>

          <section className="rounded-lg border border-cork-300/15 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-cork-300" />
              <h2 className="text-lg font-semibold">Environment variables</h2>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-md border border-cork-300/15 bg-ink-950 p-4 text-sm text-cork-100">
              {envLines.join("\n")}
            </pre>
            <p className="mt-3 text-sm leading-6 text-cork-100/70">
              `GOOGLE_API_KEY`, `GOOGLE_CSE_ID`, and `SERPAPI_KEY` are server-only. Never expose them with a `NEXT_PUBLIC_` prefix.
            </p>
          </section>

          <section className="rounded-lg border border-cork-300/15 bg-white/[0.04] p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cork-300" />
              <h2 className="text-lg font-semibold">Image search providers</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-cork-100/70">
              The `/api/image-search` route uses Google Custom Search JSON API when `GOOGLE_CSE_ID` and `GOOGLE_API_KEY` exist. If not, it uses SerpAPI when `SERPAPI_KEY` exists. If neither is configured, the app returns a setup message and still supports manual URL input and uploads.
            </p>
          </section>

          <section className="rounded-lg border border-amber-300/25 bg-amber-950/20 p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-200" />
              <h2 className="text-lg font-semibold text-amber-50">Spoiler and copyright limits</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-amber-100/82">
              The app cannot perfectly verify that an image shows the right character, actor, year, or spoiler state. Search warnings are based on query terms, blocked words, source domains, and manual approval. Search result images may be copyrighted or hotlink-protected, so uploads and legally safe saved images are the safest long-term option.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
