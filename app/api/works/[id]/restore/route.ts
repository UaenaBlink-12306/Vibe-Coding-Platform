import { NextResponse } from "next/server";
import { z } from "zod";

import { restoreVersion } from "@/lib/mutations";

const payloadSchema = z.object({
  versionId: z.string().uuid(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = payloadSchema.parse(await request.json());
    await restoreVersion(id, body.versionId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to restore version." },
      { status: 400 },
    );
  }
}
