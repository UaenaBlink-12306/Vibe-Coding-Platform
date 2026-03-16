import { NextResponse } from "next/server";

import { getViewer } from "@/lib/auth";
import { listApprovedWorks, listWorksByOwner } from "@/lib/data";
import { upsertDraft } from "@/lib/mutations";
import { draftPayloadSchema } from "@/lib/validation";

export async function GET() {
  const viewer = await getViewer();
  const works = viewer ? await listWorksByOwner(viewer.id) : await listApprovedWorks();
  return NextResponse.json({ works });
}

export async function POST(request: Request) {
  try {
    const body = draftPayloadSchema.parse(await request.json());
    const result = await upsertDraft(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save draft." },
      { status: 400 },
    );
  }
}
