import { NextResponse } from "next/server";
import { z } from "zod";

import { moderateComment } from "@/lib/mutations";

const payloadSchema = z.object({
  hidden: z.boolean(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ commentId: string }> },
) {
  try {
    const { commentId } = await params;
    const body = payloadSchema.parse(await request.json());
    await moderateComment(commentId, body.hidden);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to moderate comment." },
      { status: 400 },
    );
  }
}
