import { NextResponse } from "next/server";
import { z } from "zod";

import { categorizeWork } from "@/lib/ai";

const payloadSchema = z.object({
  title: z.string(),
  description: z.string().default(""),
  html: z.string().default(""),
  css: z.string().default(""),
  js: z.string().default(""),
});

export async function POST(request: Request) {
  try {
    const body = payloadSchema.parse(await request.json());
    const result = await categorizeWork(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to categorize work." },
      { status: 400 },
    );
  }
}
