import { NextResponse } from "next/server";

import { reviewWork } from "@/lib/mutations";
import { reviewPayloadSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const isForm = request.headers.get("content-type")?.includes("form");
    const raw = isForm
      ? Object.fromEntries((await request.formData()).entries())
      : await request.json();
    const body = reviewPayloadSchema.parse(raw);
    await reviewWork(id, body.decision, body.category, body.notes);

    if (isForm) {
      return NextResponse.redirect(new URL("/teacher/review", request.url));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to review work." },
      { status: 400 },
    );
  }
}
