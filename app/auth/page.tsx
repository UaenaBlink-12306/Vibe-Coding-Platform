import { getViewer } from "@/lib/auth";

import { AuthPanel } from "@/components/auth-panel";

export default async function AuthPage() {
  const viewer = await getViewer();

  return (
    <div className="mx-auto grid max-w-5xl gap-10 rounded-[3rem] bg-white p-8 shadow-xl ring-1 ring-black/5 lg:grid-cols-[1fr_0.8fr]">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Account access</p>
        <h1 className="mt-3 text-4xl font-black text-slate-950">Sign in to publish, review, and critique.</h1>
        <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">
          Students get studio access. Teachers review pending versions. Public users can create accounts to like and comment on approved work.
        </p>
      </div>
      <AuthPanel viewer={viewer} />
    </div>
  );
}
