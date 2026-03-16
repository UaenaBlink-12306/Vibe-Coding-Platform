import { NextResponse } from "next/server";

import { getViewer } from "@/lib/auth";
import { recordWorkView } from "@/lib/mutations";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const viewer = await getViewer();
  const { id } = await params;
  await recordWorkView(id, viewer?.id);
  return NextResponse.json({ ok: true });
}
