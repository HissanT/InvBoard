"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Mail, Plus, RefreshCw, ShieldAlert } from "lucide-react";
import { BoardCard } from "@/components/boards/BoardCard";
import { BoardCreateDialog } from "@/components/boards/BoardCreateDialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  createBoard,
  deleteBoard,
  listBoards,
  sendMagicLink,
  signOut,
  type AuthSnapshot
} from "@/lib/board/persistence";
import type { BoardRecord, BoardSummary } from "@/types/board";

export default function BoardsPage() {
  const router = useRouter();
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [auth, setAuth] = useState<AuthSnapshot | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const result = await listBoards();
      setBoards(result.boards);
      setAuth(result.auth);
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : "Unable to load boards.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function handleCreate(input: Partial<BoardRecord>) {
    const result = await createBoard(input);
    router.push(`/boards/${result.graph.board.id}`);
  }

  async function handleDelete(id: string) {
    await deleteBoard(id);
    await refresh();
  }

  async function handleMagicLink() {
    setMessage("");
    setError("");
    try {
      await sendMagicLink(email);
      setMessage("Check your email for the Supabase magic link.");
    } catch (mailError) {
      setError(mailError instanceof Error ? mailError.message : "Unable to send magic link.");
    }
  }

  async function handleSignOut() {
    await signOut();
    await refresh();
  }

  return (
    <main className="min-h-screen bg-ink-950 px-6 py-8 text-cork-50">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/" className="text-sm text-cork-300 hover:text-cork-100">
              ChronoBoard
            </Link>
            <h1 className="mt-2 text-3xl font-semibold">Investigation boards</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-cork-100/68">
              Local demo mode works without login. Supabase auth activates cloud persistence when environment variables are configured and you sign in.
            </p>
          </div>
          <div className="flex gap-2">
            <Button icon={<RefreshCw className="h-4 w-4" />} onClick={() => void refresh()} disabled={loading}>
              Refresh
            </Button>
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
              New board
            </Button>
          </div>
        </header>

        <section className="mt-6 rounded-lg border border-cork-300/15 bg-white/[0.04] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-cork-100/72">
              <ShieldAlert className="h-4 w-4 text-cork-300" />
              Mode: <span className="font-semibold text-cork-50">{auth?.mode ?? "local"}</span>
              {auth?.user?.email ? <span>({auth.user.email})</span> : null}
            </div>
            {auth?.configured ? (
              auth.user ? (
                <Button icon={<LogOut className="h-4 w-4" />} onClick={() => void handleSignOut()}>
                  Sign out
                </Button>
              ) : (
                <div className="flex min-w-[320px] gap-2">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <Button icon={<Mail className="h-4 w-4" />} onClick={() => void handleMagicLink()} disabled={!email.trim()}>
                    Sign in
                  </Button>
                </div>
              )
            ) : (
              <Link href="/settings" className="text-sm text-cork-300 hover:text-cork-100">
                Configure Supabase
              </Link>
            )}
          </div>
          {message ? <p className="mt-3 text-sm text-emerald-100">{message}</p> : null}
          {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boards.map((board) => (
            <BoardCard key={board.id} board={board} onDelete={(id) => void handleDelete(id)} />
          ))}
          {!loading && boards.length === 0 ? (
            <div className="rounded-lg border border-dashed border-cork-300/25 p-8 text-center text-cork-100/68 md:col-span-2 xl:col-span-3">
              No boards yet.
            </div>
          ) : null}
        </section>
      </div>
      <BoardCreateDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreate={handleCreate} />
    </main>
  );
}
