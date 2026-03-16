import Link from "next/link";
import { ArrowRight, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";

import { listApprovedWorks } from "@/lib/data";

import { WorkCard } from "@/components/work-card";
import { Badge } from "@/components/ui";

export default async function Home() {
  const works = await listApprovedWorks();

  return (
    <div className="space-y-12">
      <section className="grid gap-8 rounded-[3rem] bg-slate-950 px-8 py-12 text-white shadow-2xl lg:grid-cols-[1.25fr_0.85fr]">
        <div>
          <Badge tone="accent">Moderated student runtime platform</Badge>
          <h1 className="mt-6 max-w-3xl text-5xl font-black tracking-tight sm:text-6xl">
            Upload, review, and showcase student-built HTML apps that people can actually use.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Students can code in-browser or upload files. Teachers review before publishing. The public gets a clean gallery. DeepSeek organizes projects and critiques them without writing code.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 font-semibold text-slate-950"
            >
              Open studio <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/teacher/review"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-white"
            >
              Teacher review
            </Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <GraduationCap className="h-8 w-8 text-amber-300" />
            <h2 className="mt-4 text-xl font-bold">Student studio</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Monaco-powered HTML, CSS, and JS editing with upload support, autosaved drafts, and restoreable versions.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <ShieldCheck className="h-8 w-8 text-emerald-300" />
            <h2 className="mt-4 text-xl font-bold">Teacher moderation</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Review queue, category overrides, comment moderation, and safe public publishing flow.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <Sparkles className="h-8 w-8 text-cyan-300" />
            <h2 className="mt-4 text-xl font-bold">DeepSeek guidance</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              AI-generated categorization and critique-only advice that never returns code.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Approved works</p>
            <h2 className="text-3xl font-black text-slate-950">Browse the live gallery</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-500">
            Public viewers can run approved apps immediately. Likes and comments require login to keep the community accountable.
          </p>
        </div>
        {works.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
            No approved works yet. Open the studio to create the first one.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {works.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
