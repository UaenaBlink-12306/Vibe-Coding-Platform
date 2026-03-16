import { redirect } from "next/navigation";

import { getViewer } from "@/lib/auth";
import { listReviewQueue } from "@/lib/data";
import { composeRuntimeHtml } from "@/lib/runtime";

import { Badge, Button, Input, Textarea } from "@/components/ui";

export default async function TeacherReviewPage() {
  const viewer = await getViewer();
  if (!viewer || !["teacher", "admin"].includes(viewer.role)) {
    redirect("/auth");
  }

  const queue = await listReviewQueue();

  return (
    <div className="space-y-8">
      <section className="rounded-[3rem] bg-white p-8 shadow-sm ring-1 ring-black/5">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Teacher review</p>
        <h1 className="mt-3 text-4xl font-black text-slate-950">Approve carefully, keep the gallery sharp.</h1>
      </section>
      <div className="space-y-6">
        {queue.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
            No pending versions right now.
          </div>
        ) : (
          queue.map((item) => (
            <article key={item.id} className="grid gap-6 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-black/5 xl:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone="accent">{item.primary_category ?? item.classification?.primary_category ?? "Experimental"}</Badge>
                  <span className="text-sm text-slate-500">{item.author_name ?? "Student author"}</span>
                </div>
                <h2 className="mt-4 text-3xl font-black text-slate-950">{item.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {item.summary ?? item.description ?? "No summary yet."}
                </p>
                {item.pendingVersion ? (
                  <iframe
                    title={`${item.title} preview`}
                    srcDoc={composeRuntimeHtml({
                      title: item.title,
                      html: item.pendingVersion.html,
                      css: item.pendingVersion.css,
                      js: item.pendingVersion.js,
                    })}
                    sandbox="allow-scripts"
                    className="mt-5 h-[360px] w-full rounded-[1.5rem] border border-slate-200 bg-[#fff7eb]"
                  />
                ) : null}
              </div>
              <div className="space-y-4 rounded-[1.75rem] bg-slate-50 p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">AI recommendation</p>
                <p className="text-sm leading-6 text-slate-600">
                  {item.classification?.summary ?? "No AI summary stored yet."}
                </p>
                <form action={`/api/works/${item.id}/review`} method="post" className="space-y-3">
                  <input type="hidden" name="decision" value="approve" />
                  <Input name="category" defaultValue={item.classification?.primary_category ?? item.primary_category ?? ""} placeholder="Category override" />
                  <Textarea name="notes" placeholder="Approval notes for the audit trail." className="min-h-24" />
                  <Button className="w-full">Approve work</Button>
                </form>
                <form action={`/api/works/${item.id}/review`} method="post" className="space-y-3">
                  <input type="hidden" name="decision" value="reject" />
                  <Textarea name="notes" placeholder="Explain why this needs changes." className="min-h-24" />
                  <Button variant="danger" className="w-full">
                    Reject version
                  </Button>
                </form>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
