import { NextResponse } from "next/server";

import { getEnv } from "@/lib/env";
import { pruneSupersededVersions } from "@/lib/data";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = authHeader?.replace("Bearer ", "");

  if (!secret || secret !== getEnv().cronSecret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const deleted = await pruneSupersededVersions();
  return NextResponse.json({ deleted });
}
