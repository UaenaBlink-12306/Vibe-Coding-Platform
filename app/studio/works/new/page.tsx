import { redirect } from "next/navigation";

import { getViewer } from "@/lib/auth";

import { StudioWorkbench } from "@/components/studio-workbench";

export default async function NewWorkPage() {
  const viewer = await getViewer();
  if (!viewer) {
    redirect("/auth");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">New work</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950">Create your next interactive project.</h1>
      </div>
      <StudioWorkbench work={null} draft={null} versions={[]} />
    </div>
  );
}
