import { NextResponse } from "next/server";

import { toggleLike } from "@/lib/mutations";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const result = await toggleLike(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update like." },
      { status: 400 },
    );
  }
}
