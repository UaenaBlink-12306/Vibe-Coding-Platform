import { notFound } from "next/navigation";

import { getViewer } from "@/lib/auth";
import { getWorkBySlug } from "@/lib/data";
import { buildPreviewUrl } from "@/lib/runtime";

import { CommentThread } from "@/components/comment-thread";
import { Badge } from "@/components/ui";
import { ViewBeacon } from "@/components/view-beacon";
import { WorkLikeButton } from "@/components/work-like-button";

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const viewer = await getViewer();
  const { slug } = await params;
  const work = await getWorkBySlug(slug, viewer);

  if (!work) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <ViewBeacon workId={work.id} />
      <section className="grid gap-6 rounded-[3rem] bg-white p-8 shadow-sm ring-1 ring-black/5 xl:grid-cols-[1.25fr_0.75fr]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="accent">{work.primary_category ?? "Experimental"}</Badge>
            {work.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
          <h1 className="mt-5 text-5xl font-black tracking-tight text-slate-950">{work.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
            {work.summary ?? work.description ?? "This student-built app is now live in the gallery."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <WorkLikeButton
              workId={work.id}
              initialCount={work.like_count}
              initialLiked={work.viewerHasLiked}
              disabled={!viewer}
            />
            <div className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
              {work.comment_count} comments
            </div>
            <div className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
              {work.view_count} views
            </div>
          </div>
        </div>
        <div className="rounded-[2rem] bg-slate-950 p-5 text-slate-100">
          <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Use instructions</p>
          <p className="mt-4 text-sm leading-7 text-slate-200">
            {work.instructions ?? "No special instructions supplied."}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-sm">
        {work.currentVersion ? (
          <iframe
            title={`${work.title} runtime`}
            src={buildPreviewUrl(work.currentVersion.id)}
            sandbox="allow-scripts"
            className="h-[640px] w-full bg-[#fff7eb]"
          />
        ) : (
          <div className="p-10 text-center text-slate-500">No approved version is currently available.</div>
        )}
      </section>

      <CommentThread
        workId={work.id}
        comments={work.comments}
        viewerId={viewer?.id ?? null}
        canModerate={Boolean(viewer && ["teacher", "admin"].includes(viewer.role))}
      />
    </div>
  );
}
