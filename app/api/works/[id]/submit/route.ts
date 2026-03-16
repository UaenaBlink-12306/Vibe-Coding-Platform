import { NextResponse } from "next/server";

import { submitDraftForReview } from "@/lib/mutations";
import { submitPayloadSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = submitPayloadSchema.parse(await request.json());
    const result = await submitDraftForReview(id, body.submissionNotes);
    return NextResponse.json({ version: result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit work." },
      { status: 400 },
    );
  }
}
