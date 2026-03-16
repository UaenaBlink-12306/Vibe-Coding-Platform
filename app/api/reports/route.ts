import { NextResponse } from "next/server";

import { reportWork } from "@/lib/mutations";
import { reportPayloadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = reportPayloadSchema.parse(await request.json());
    await reportWork(body.workId, body.reason);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to file report." },
      { status: 400 },
    );
  }
}
