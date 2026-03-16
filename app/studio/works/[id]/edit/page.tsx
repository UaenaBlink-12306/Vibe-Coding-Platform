import { notFound, redirect } from "next/navigation";

import { getViewer } from "@/lib/auth";
import { getEditableWork } from "@/lib/data";

import { StudioWorkbench } from "@/components/studio-workbench";

export default async function EditWorkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) {
    redirect("/auth");
  }

  const { id } = await params;
  const editable = await getEditableWork(id);
  if (!editable || editable.work.author_id !== viewer.id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Editing</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950">{editable.work.title}</h1>
      </div>
      <StudioWorkbench work={editable.work} draft={editable.draft} versions={editable.versions} />
    </div>
  );
}
