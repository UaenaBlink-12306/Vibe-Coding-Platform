import Link from "next/link";

import type { Viewer } from "@/lib/types";

import { AuthPanel } from "./auth-panel";

export function SiteShell({
  viewer,
  children,
}: React.PropsWithChildren<{
  viewer: Viewer | null;
}>) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.35),_transparent_32%),linear-gradient(180deg,_#f8f5ef_0%,_#fffaf2_100%)]">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
          <div>
            <Link href="/" className="text-xl font-black tracking-tight text-slate-950">
              Vibe Coding Platform
            </Link>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
              Student-built apps, reviewed for real use
            </p>
          </div>
          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
            <Link href="/">Gallery</Link>
            <Link href="/studio">Studio</Link>
            {viewer && ["teacher", "admin"].includes(viewer.role) ? (
              <Link href="/teacher/review">Teacher Review</Link>
            ) : null}
            <Link href="/auth">Auth</Link>
          </nav>
          <AuthPanel viewer={viewer} />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}
