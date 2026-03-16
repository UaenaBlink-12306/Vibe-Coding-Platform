import { NextResponse } from "next/server";

import { getViewer } from "@/lib/auth";
import { addComment } from "@/lib/mutations";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { CommentRecord } from "@/lib/types";
import { commentPayloadSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const viewer = await getViewer();
  const { id } = await params;
  const { data } = await createSupabaseServiceClient()
    .from("comments")
    .select("id, work_id, user_id, content, is_hidden, created_at, profiles(display_name)")
    .eq("work_id", id)
    .order("created_at", { ascending: true });

  const comments: CommentRecord[] = (data ?? [])
    .map((row) => ({
      id: String(row.id),
      work_id: String(row.work_id),
      user_id: String(row.user_id),
      author_name:
        (Array.isArray(row.profiles)
          ? row.profiles[0]?.display_name
          : (row.profiles as { display_name?: string } | null)?.display_name) ?? null,
      content: String(row.content),
      is_hidden: Boolean(row.is_hidden),
      created_at: String(row.created_at),
    }))
    .filter(
      (comment) =>
        !comment.is_hidden || viewer?.id === comment.user_id || ["teacher", "admin"].includes(viewer?.role ?? ""),
    );

  return NextResponse.json({ comments });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = commentPayloadSchema.parse(await request.json());
    await addComment(id, body.content);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to add comment." },
      { status: 400 },
    );
  }
}
