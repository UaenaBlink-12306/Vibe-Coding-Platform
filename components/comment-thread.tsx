"use client";

import { startTransition, useState } from "react";

import type { CommentRecord } from "@/lib/types";

import { Button, Textarea } from "./ui";

export function CommentThread({
  workId,
  comments: initialComments,
  viewerId,
  canModerate,
}: {
  workId: string;
  comments: CommentRecord[];
  viewerId: string | null;
  canModerate: boolean;
}) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function refreshComments() {
    const response = await fetch(`/api/works/${workId}/comments`);
    const data = (await response.json()) as { comments: CommentRecord[] };
    setComments(data.comments);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[2rem] border border-black/5 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-bold text-slate-950">Comments</h3>
        {viewerId ? (
          <div className="mt-4 space-y-3">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Share what worked, what confused you, or what could feel sharper."
            />
            <Button
              onClick={() => {
                setMessage(null);
                startTransition(async () => {
                  const response = await fetch(`/api/works/${workId}/comments`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content }),
                  });
                  if (!response.ok) {
                    const error = (await response.json()) as { error?: string };
                    setMessage(error.error ?? "Unable to post comment.");
                    return;
                  }
                  setContent("");
                  await refreshComments();
                });
              }}
              disabled={!content.trim()}
            >
              Post comment
            </Button>
            {message ? <p className="text-sm text-rose-700">{message}</p> : null}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">Sign in to like or comment on student work.</p>
        )}
      </div>
      <div className="space-y-3">
        {comments.map((comment) => (
          <article key={comment.id} className="rounded-[2rem] border border-black/5 bg-white p-5 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{comment.author_name ?? "Community member"}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  {new Date(comment.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                {viewerId === comment.user_id ? (
                  <Button
                    variant="ghost"
                    onClick={() =>
                      startTransition(async () => {
                        await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
                        await refreshComments();
                      })
                    }
                  >
                    Delete
                  </Button>
                ) : null}
                {canModerate ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      startTransition(async () => {
                        await fetch(`/api/comments/${comment.id}/moderate`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ hidden: !comment.is_hidden }),
                        });
                        await refreshComments();
                      })
                    }
                  >
                    {comment.is_hidden ? "Unhide" : "Hide"}
                  </Button>
                ) : null}
              </div>
            </div>
            <p className="text-sm leading-7 text-slate-700">
              {comment.is_hidden ? "Hidden by a teacher." : comment.content}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
