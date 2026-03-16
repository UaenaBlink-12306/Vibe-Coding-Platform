import { NextResponse } from "next/server";

import { generateAdvice } from "@/lib/ai";
import { requireViewer } from "@/lib/auth";
import { listWorksByOwner } from "@/lib/data";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { AdviceRecord } from "@/lib/types";
import { advicePayloadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const viewer = await requireViewer();
    const body = advicePayloadSchema.parse(await request.json());

    const priorWorks = await listWorksByOwner(viewer.id);
    const priorWorkSummary = priorWorks
      .filter((work) => work.id !== body.workId)
      .slice(0, 5)
      .map((work) => `${work.title}: ${work.summary ?? work.description ?? "No summary"}`)
      .join("\n");

    let currentTitle = "Untitled work";
    let currentDescription = "";
    if (body.workId) {
      const { data } = await createSupabaseServiceClient()
        .from("works")
        .select("title, description")
        .eq("id", body.workId)
        .maybeSingle();
      const workRecord = data as { title?: string; description?: string | null } | null;
      currentTitle = workRecord?.title ?? currentTitle;
      currentDescription = workRecord?.description ?? currentDescription;
    }

    const responseText = await generateAdvice({
      prompt: body.prompt,
      title: currentTitle,
      description: currentDescription,
      html: body.html,
      css: body.css,
      js: body.js,
      priorWorkSummary,
    });

    const { data, error } = await createSupabaseServiceClient()
      .from("ai_advice_sessions")
      .insert({
        work_id: body.workId ?? null,
        user_id: viewer.id,
        prompt: body.prompt,
        response: responseText,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Unable to store advice.");
    }

    return NextResponse.json({ record: data as AdviceRecord });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate advice." },
      { status: 400 },
    );
  }
}
