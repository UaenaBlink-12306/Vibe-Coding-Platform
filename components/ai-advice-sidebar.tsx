"use client";

import { startTransition, useState } from "react";

import type { AdviceRecord, WorkSource } from "@/lib/types";

import { Button, Textarea } from "./ui";

export function AiAdviceSidebar({
  workId,
  source,
}: {
  workId: string | null;
  source: WorkSource;
}) {
  const [prompt, setPrompt] = useState("What should I improve next?");
  const [history, setHistory] = useState<AdviceRecord[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <aside className="rounded-[2rem] border border-black/5 bg-slate-950 p-5 text-slate-100 shadow-xl">
      <p className="text-xs uppercase tracking-[0.28em] text-amber-300">DeepSeek critique</p>
      <h3 className="mt-2 text-2xl font-black">Improve without auto-generated code</h3>
      <p className="mt-3 text-sm leading-6 text-slate-300">
        This sidebar can see the current work and your own previous projects. It is only allowed to give critique and next-step guidance.
      </p>
      <Textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        className="mt-5 border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500"
      />
      <Button
        className="mt-3 w-full bg-amber-400 text-slate-950 hover:bg-amber-300"
        disabled={pending || !prompt.trim()}
        onClick={() => {
          setPending(true);
          setError(null);
          startTransition(async () => {
            const response = await fetch("/api/ai/advice", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                workId,
                prompt,
                ...source,
              }),
            });
            const json = (await response.json()) as { error?: string; record?: AdviceRecord };
            if (!response.ok || !json.record) {
              setError(json.error ?? "Unable to generate advice.");
            } else {
              const record = json.record;
              setHistory((current) => [record, ...current]);
            }
            setPending(false);
          });
        }}
      >
        {pending ? "Thinking..." : "Get critique"}
      </Button>
      {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
      <div className="mt-6 space-y-3">
        {history.length === 0 ? (
          <p className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            No advice yet. Ask about UX, accessibility, clarity, pacing, theme, or what to tackle next.
          </p>
        ) : (
          history.map((entry) => (
            <article key={entry.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-amber-200">{entry.prompt}</p>
              <p className="mt-3 text-sm leading-7 text-slate-100">{entry.response}</p>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}
