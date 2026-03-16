"use client";

import Editor from "@monaco-editor/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useDeferredValue, useMemo, useState } from "react";

import type { WorkDraftRecord, WorkSummary, WorkVersionRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

import { AiAdviceSidebar } from "./ai-advice-sidebar";
import { Badge, Button, Input, Textarea } from "./ui";

type Tab = "html" | "css" | "js";

export function StudioWorkbench({
  work,
  draft,
  versions,
}: {
  work: WorkSummary | null;
  draft: WorkDraftRecord | null;
  versions: WorkVersionRecord[];
}) {
  const router = useRouter();
  const [workId, setWorkId] = useState(work?.id ?? null);
  const [title, setTitle] = useState(draft?.title ?? work?.title ?? "");
  const [description, setDescription] = useState(draft?.description ?? work?.description ?? "");
  const [instructions, setInstructions] = useState(draft?.instructions ?? "");
  const [html, setHtml] = useState(draft?.html ?? "<main>\n  <h1>Hello world</h1>\n</main>");
  const [css, setCss] = useState(draft?.css ?? "body { font-family: sans-serif; padding: 2rem; }");
  const [js, setJs] = useState(draft?.js ?? "console.log('ready');");
  const [message, setMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("html");
  const [pending, setPending] = useState(false);

  const previewDoc = useMemo(
    () => `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`,
    [css, html, js],
  );
  const deferredPreview = useDeferredValue(previewDoc);

  const tabValue = activeTab === "html" ? html : activeTab === "css" ? css : js;
  const setTabValue = activeTab === "html" ? setHtml : activeTab === "css" ? setCss : setJs;

  async function saveDraft(sourceMode: "editor" | "upload") {
    setPending(true);
    setMessage(null);

    const response = await fetch("/api/works", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workId,
        title,
        description,
        instructions,
        html,
        css,
        js,
        sourceMode,
      }),
    });

    const json = (await response.json()) as { error?: string; workId?: string };
    setPending(false);

    if (!response.ok || !json.workId) {
      setMessage(json.error ?? "Unable to save the draft.");
      return;
    }

    setWorkId(json.workId);
    setMessage("Draft saved.");
    router.replace(`/studio/works/${json.workId}/edit`);
    router.refresh();
  }

  async function submit() {
    if (!workId) {
      await saveDraft("editor");
      return;
    }

    setPending(true);
    setMessage(null);
    const response = await fetch(`/api/works/${workId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionNotes: "Submitted from the studio workbench." }),
    });
    const json = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setMessage(json.error ?? "Unable to submit for review.");
      return;
    }
    setMessage("Submitted for teacher review.");
    router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
      <section className="space-y-6">
        <div className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">Work title</label>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Retro racing game" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the idea, audience, or interaction goal."
                className="min-h-24"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">Usage instructions</label>
              <Textarea
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                placeholder="Explain controls, shortcuts, or how someone should use the app."
                className="min-h-24"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              disabled={pending || !title.trim()}
              onClick={() => startTransition(() => void saveDraft("editor"))}
            >
              {pending ? "Saving..." : "Save draft"}
            </Button>
            <Button variant="outline" disabled={pending || !title.trim()} onClick={() => startTransition(() => void submit())}>
              Submit for review
            </Button>
            {workId && work?.slug ? (
              <Link href={`/works/${work.slug}`} className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700">
                View public page
              </Link>
            ) : null}
          </div>
          {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}
        </div>

        <div className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 rounded-full bg-slate-100 p-1">
              {(["html", "css", "js"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em]",
                    activeTab === tab ? "bg-white text-slate-950 shadow-sm" : "text-slate-500",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <label className="inline-flex cursor-pointer items-center rounded-full border border-slate-300 px-4 py-2 font-semibold text-slate-700">
                Upload HTML
                <input
                  type="file"
                  accept=".html,text/html"
                  className="hidden"
                  onChange={(event) => readFile(event.target.files?.[0], setHtml)}
                />
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-full border border-slate-300 px-4 py-2 font-semibold text-slate-700">
                Upload CSS
                <input
                  type="file"
                  accept=".css,text/css"
                  className="hidden"
                  onChange={(event) => readFile(event.target.files?.[0], setCss)}
                />
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-full border border-slate-300 px-4 py-2 font-semibold text-slate-700">
                Upload JS
                <input
                  type="file"
                  accept=".js,text/javascript"
                  className="hidden"
                  onChange={(event) => readFile(event.target.files?.[0], setJs)}
                />
              </label>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200">
            <Editor
              height="520px"
              defaultLanguage={activeTab}
              language={activeTab}
              value={tabValue}
              theme="vs-dark"
              onChange={(value) => setTabValue(value ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "on",
                padding: { top: 16 },
              }}
            />
          </div>
        </div>

        <div className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Version history</p>
              <h3 className="text-xl font-bold text-slate-950">Restore any approved snapshot</h3>
            </div>
            <Badge tone="success">Keep last 5 approved backups</Badge>
          </div>
          <div className="space-y-3">
            {versions.length === 0 ? (
              <p className="text-sm text-slate-500">No versions yet. Save the draft, then submit for review.</p>
            ) : (
              versions.map((version) => (
                <div
                  key={version.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      Version {version.version_number} · {version.status}
                    </p>
                    <p className="text-sm text-slate-500">
                      {new Date(version.created_at).toLocaleString()} · {version.source_mode}
                    </p>
                  </div>
                  {workId ? (
                    <Button
                      variant="outline"
                      onClick={() =>
                        startTransition(async () => {
                          await fetch(`/api/works/${workId}/restore`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ versionId: version.id }),
                          });
                          router.refresh();
                        })
                      }
                    >
                      Restore
                    </Button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-sm">
          <div className="border-b border-black/5 px-6 py-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Live draft preview</p>
            <h3 className="text-xl font-bold text-slate-950">Sandboxed locally before review</h3>
          </div>
          <iframe
            title="Draft preview"
            srcDoc={deferredPreview}
            sandbox="allow-scripts"
            className="h-[520px] w-full bg-[#fff7eb]"
          />
        </div>

        <AiAdviceSidebar workId={workId} source={{ html, css, js }} />
      </section>
    </div>
  );
}

function readFile(file: File | undefined, setValue: (value: string) => void) {
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => setValue(typeof reader.result === "string" ? reader.result : "");
  reader.readAsText(file);
}
