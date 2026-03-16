import Link from "next/link";
import { ArrowUpRight, Heart, MessageCircle } from "lucide-react";

import type { WorkSummary } from "@/lib/types";
import { formatCount, formatDate } from "@/lib/utils";

import { Badge } from "./ui";

export function WorkCard({ work }: { work: WorkSummary }) {
  return (
    <article className="group flex h-full flex-col rounded-[2rem] border border-black/5 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mb-4 flex items-start justify-between gap-3">
        <Badge tone="accent">{work.primary_category ?? "Experimental"}</Badge>
        <span className="text-xs text-slate-500">{formatDate(work.published_at ?? work.created_at)}</span>
      </div>
      <h3 className="text-xl font-bold text-slate-950">{work.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
        {work.summary ?? work.description ?? "A fresh student-built interactive app."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {work.tags.slice(0, 4).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between pt-6">
        <div className="flex gap-4 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Heart className="h-4 w-4" /> {formatCount(work.like_count)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-4 w-4" /> {formatCount(work.comment_count)}
          </span>
        </div>
        <Link
          href={`/works/${work.slug}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-950"
        >
          Open <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
