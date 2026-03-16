import { NextResponse } from "next/server";

import { deleteComment } from "@/lib/mutations";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ commentId: string }> },
) {
  try {
    const { commentId } = await params;
    await deleteComment(commentId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to delete comment." },
      { status: 400 },
    );
  }
}
