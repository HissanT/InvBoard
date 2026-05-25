import { ArrowRight, EyeOff, GitBranch, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-ink-950 text-cork-50">
      <section className="relative flex min-h-screen items-center px-6 py-10">
        <div className="absolute inset-0 board-grid opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/78 to-ink-950/30" />
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cork-300/30 bg-ink-950/65 px-3 py-1 text-sm text-cork-100">
              <ShieldAlert className="h-4 w-4 text-cork-300" />
              Spoiler-aware detective boards
            </div>
            <h1 className="text-5xl font-semibold tracking-normal text-cork-50 sm:text-6xl">
              ChronoBoard
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-cork-100/84">
              Create pinned character cards, track eras, connect theories with colored strings,
              and keep image searches cautious while watching complex shows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/boards"
                className="inline-flex items-center gap-2 rounded-md bg-cork-300 px-5 py-3 font-medium text-ink-950 transition hover:bg-cork-100"
              >
                Open boards
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/settings"
                className="inline-flex items-center gap-2 rounded-md border border-cork-300/30 bg-ink-950/55 px-5 py-3 font-medium text-cork-50 transition hover:border-cork-300/65"
              >
                Provider setup
              </Link>
            </div>
          </div>
          <div className="relative hidden min-h-[520px] lg:block">
            <div className="absolute left-6 top-8 h-52 w-44 rotate-[-6deg] rounded-md border border-cork-100/30 bg-[#e8dcc4] p-3 text-ink-950 shadow-pin">
              <div className="mx-auto mb-2 h-4 w-4 rounded-full bg-red-700 shadow" />
              <div className="h-28 rounded bg-ink-800" />
              <p className="mt-3 text-lg font-semibold">M. Adler</p>
              <p className="text-xs uppercase text-ink-700">1986</p>
            </div>
            <div className="absolute right-12 top-24 h-56 w-48 rotate-[5deg] rounded-md border border-cork-100/30 bg-[#f4ead6] p-3 text-ink-950 shadow-pin">
              <div className="mx-auto mb-2 h-4 w-4 rounded-full bg-cork-500 shadow" />
              <div className="h-32 rounded bg-gradient-to-br from-slate-700 to-slate-950" />
              <p className="mt-3 text-lg font-semibold">Unknown Caller</p>
              <p className="text-xs uppercase text-ink-700">2019</p>
            </div>
            <div className="absolute bottom-24 left-40 h-48 w-44 rotate-[3deg] rounded-md border border-cork-100/30 bg-[#e0d4be] p-3 text-ink-950 shadow-pin">
              <div className="mx-auto mb-2 h-4 w-4 rounded-full bg-blue-800 shadow" />
              <div className="h-24 rounded bg-gradient-to-br from-zinc-700 to-zinc-950" />
              <p className="mt-3 text-lg font-semibold">Power Plant</p>
              <p className="text-xs uppercase text-ink-700">Location</p>
            </div>
            <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
              <line x1="170" y1="190" x2="390" y2="210" stroke="#b91c1c" strokeWidth="4" />
              <line x1="420" y1="310" x2="280" y2="390" stroke="#d9a441" strokeWidth="4" strokeDasharray="10 8" />
              <line x1="210" y1="410" x2="470" y2="235" stroke="#2563eb" strokeWidth="3" />
            </svg>
            <div className="absolute bottom-8 right-4 rounded-md border border-cork-300/25 bg-ink-950/80 p-4 text-sm text-cork-100 shadow-glow">
              <div className="flex items-center gap-2">
                <EyeOff className="h-4 w-4 text-cork-300" />
                Manual approval for searched images
              </div>
              <div className="mt-2 flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-blue-300" />
                Freeform, timeline, and theory layouts
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
