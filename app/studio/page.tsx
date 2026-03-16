import Link from "next/link";
import { redirect } from "next/navigation";

import { getViewer } from "@/lib/auth";
import { listWorksByOwner } from "@/lib/data";

import { WorkCard } from "@/components/work-card";
import { Button } from "@/components/ui";

export default async function StudioPage() {
  const viewer = await getViewer();
  if (!viewer) {
    redirect("/auth");
  }

  const works = await listWorksByOwner(viewer.id);

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-6 rounded-[3rem] bg-white p-8 shadow-sm ring-1 ring-black/5">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Studio</p>
          <h1 className="mt-3 text-4xl font-black text-slate-950">Build, iterate, and submit your work.</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
            Drafts autosave into a single working copy. Submissions become reviewable versions. Restores create a new pending version instead of overwriting the public release.
          </p>
        </div>
        <Link href="/studio/works/new">
          <Button>Start a new app</Button>
        </Link>
      </section>
      {works.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
          You have not created any work yet.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {works.map((work) => (
            <div key={work.id} className="space-y-3">
              <WorkCard work={work} />
              <Link href={`/studio/works/${work.id}/edit`} className="inline-flex text-sm font-semibold text-slate-900">
                Continue editing →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
