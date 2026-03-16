import { NextResponse } from "next/server";

import { upsertDraft } from "@/lib/mutations";
import { draftPayloadSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = draftPayloadSchema.parse(await request.json());
    const result = await upsertDraft({ ...body, workId: id });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save draft." },
      { status: 400 },
    );
  }
}
