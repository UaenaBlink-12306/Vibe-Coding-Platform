import { revalidatePath, revalidateTag } from "next/cache";

import { categorizeWork } from "@/lib/ai";
import { requireTeacher, requireViewer } from "@/lib/auth";
import { KEEP_SUPERSEDED_VERSION_COUNT } from "@/lib/constants";
import { buildSlug } from "@/lib/slugs";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { Category } from "@/lib/types";
import { validateRuntimeSource } from "@/lib/validation";

type DraftInput = {
  workId?: string;
  title: string;
  description?: string | null;
  instructions?: string | null;
  html: string;
  css: string;
  js: string;
  sourceMode: "editor" | "upload";
};

const service = () => createSupabaseServiceClient();

export async function upsertDraft(input: DraftInput) {
  const viewer = await requireViewer();
  validateRuntimeSource(input.html, input.css, input.js);

  let workId = input.workId;
  if (!workId) {
    const { data: created, error } = await service()
      .from("works")
      .insert({
        author_id: viewer.id,
        title: input.title,
        slug: buildSlug(input.title),
        description: input.description ?? null,
        instructions: input.instructions ?? null,
        status: "draft",
      })
      .select("id")
      .single();

    if (error || !created) {
      throw new Error(error?.message ?? "Unable to create the work.");
    }

    workId = created.id;
  } else {
    const { data: existing } = await service()
      .from("works")
      .select("author_id")
      .eq("id", workId)
      .maybeSingle();

    if (existing?.author_id !== viewer.id) {
      throw new Error("You can only edit your own works.");
    }
  }

  const { error: workError } = await service()
    .from("works")
    .update({
      title: input.title,
      description: input.description ?? null,
      instructions: input.instructions ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workId);

  if (workError) {
    throw new Error(workError.message);
  }

  const { error: draftError } = await service()
    .from("work_drafts")
    .upsert(
      {
        work_id: workId,
        title: input.title,
        description: input.description ?? null,
        instructions: input.instructions ?? null,
        html: input.html,
        css: input.css,
        js: input.js,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "work_id" },
    );

  if (draftError) {
    throw new Error(draftError.message);
  }

  revalidatePath("/studio");
  revalidatePath(`/studio/works/${workId}/edit`);
  return { workId };
}

export async function submitDraftForReview(workId: string, submissionNotes?: string | null) {
  const viewer = await requireViewer();
  const { data: work } = await service()
    .from("works")
    .select("id, author_id, title, description, current_version_id")
    .eq("id", workId)
    .maybeSingle();

  if (!work || work.author_id !== viewer.id) {
    throw new Error("You can only submit your own work.");
  }

  const { data: draft } = await service()
    .from("work_drafts")
    .select("*")
    .eq("work_id", workId)
    .maybeSingle();

  if (!draft) {
    throw new Error("Save a draft before submitting for review.");
  }

  validateRuntimeSource(draft.html, draft.css, draft.js);

  const { data: existingVersions } = await service()
    .from("work_versions")
    .select("version_number")
    .eq("work_id", workId)
    .order("version_number", { ascending: false })
    .limit(1);

  const nextVersion = ((existingVersions?.[0]?.version_number as number | undefined) ?? 0) + 1;

  const { data: version, error: versionError } = await service()
    .from("work_versions")
    .insert({
      work_id: workId,
      version_number: nextVersion,
      status: "pending_review",
      source_mode: "editor",
      submission_notes: submissionNotes ?? null,
      created_by: viewer.id,
      html: draft.html,
      css: draft.css,
      js: draft.js,
    })
    .select("*")
    .single();

  if (versionError || !version) {
    throw new Error(versionError?.message ?? "Unable to create the review version.");
  }

  const classification = await categorizeWork({
    title: draft.title,
    description: draft.description ?? "",
    html: draft.html,
    css: draft.css,
    js: draft.js,
  });

  await service()
    .from("work_ai_classifications")
    .upsert(
      {
        work_id: workId,
        primary_category: classification.primaryCategory,
        tags: classification.tags,
        summary: classification.summary,
        moderation_notes: classification.moderationNotes,
        confidence: classification.confidence,
      },
      { onConflict: "work_id" },
    );

  await service()
    .from("works")
    .update({
      status: "pending_review",
      title: draft.title,
      description: draft.description ?? null,
      instructions: draft.instructions ?? null,
      primary_category: classification.primaryCategory,
      tags: classification.tags,
      summary: classification.summary,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workId);

  revalidatePath("/studio");
  revalidatePath("/teacher/review");
  revalidatePath(`/studio/works/${workId}/edit`);
  return version;
}

export async function restoreVersion(workId: string, versionId: string) {
  const viewer = await requireViewer();
  const { data: work } = await service()
    .from("works")
    .select("author_id, title, description, instructions")
    .eq("id", workId)
    .maybeSingle();

  if (!work || work.author_id !== viewer.id) {
    throw new Error("You can only restore your own work.");
  }

  const { data: version } = await service()
    .from("work_versions")
    .select("*")
    .eq("id", versionId)
    .eq("work_id", workId)
    .maybeSingle();

  if (!version) {
    throw new Error("Version not found.");
  }

  const { data: maxVersion } = await service()
    .from("work_versions")
    .select("version_number")
    .eq("work_id", workId)
    .order("version_number", { ascending: false })
    .limit(1);

  const nextVersion = ((maxVersion?.[0]?.version_number as number | undefined) ?? 0) + 1;

  const { error } = await service().from("work_versions").insert({
    work_id: workId,
    version_number: nextVersion,
    status: "pending_review",
    source_mode: "restore",
    submission_notes: `Restored from version ${version.version_number}`,
    created_by: viewer.id,
    html: version.html,
    css: version.css,
    js: version.js,
  });

  if (error) {
    throw new Error(error.message);
  }

  await service()
    .from("work_drafts")
    .upsert(
      {
        work_id: workId,
        title: work.title,
        description: work.description ?? null,
        instructions: work.instructions ?? null,
        html: version.html,
        css: version.css,
        js: version.js,
      },
      { onConflict: "work_id" },
    )
    .throwOnError();

  await service()
    .from("works")
    .update({ status: "pending_review", updated_at: new Date().toISOString() })
    .eq("id", workId);

  revalidatePath("/studio");
  revalidatePath("/teacher/review");
  revalidatePath(`/studio/works/${workId}/edit`);
}

export async function toggleLike(workId: string) {
  const viewer = await requireViewer();
  const { data: existing } = await service()
    .from("likes")
    .select("id")
    .eq("work_id", workId)
    .eq("user_id", viewer.id)
    .maybeSingle();

  if (existing) {
    await service().from("likes").delete().eq("id", existing.id);
    return { liked: false };
  }

  await service().from("likes").insert({ work_id: workId, user_id: viewer.id });
  return { liked: true };
}

export async function addComment(workId: string, content: string) {
  const viewer = await requireViewer();
  const { error } = await service().from("comments").insert({
    work_id: workId,
    user_id: viewer.id,
    content,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidateTag("works-catalog", "max");
}

export async function deleteComment(commentId: string) {
  const viewer = await requireViewer();
  const { data: comment } = await service()
    .from("comments")
    .select("user_id")
    .eq("id", commentId)
    .maybeSingle();

  if (!comment || comment.user_id !== viewer.id) {
    throw new Error("You can only delete your own comment.");
  }

  await service().from("comments").delete().eq("id", commentId);
}

export async function moderateComment(commentId: string, hidden: boolean) {
  await requireTeacher();
  await service().from("comments").update({ is_hidden: hidden }).eq("id", commentId);
}

export async function reportWork(workId: string, reason: string) {
  const viewer = await requireViewer();
  await service().from("reports").insert({
    work_id: workId,
    reporter_id: viewer.id,
    reason,
  });
}

export async function reviewWork(workId: string, decision: "approve" | "reject", category?: Category, notes?: string | null) {
  const teacher = await requireTeacher();
  const { data: work } = await service()
    .from("works")
    .select("id, current_version_id")
    .eq("id", workId)
    .maybeSingle();

  if (!work) {
    throw new Error("Work not found.");
  }

  const { data: pendingVersion } = await service()
    .from("work_versions")
    .select("*")
    .eq("work_id", workId)
    .eq("status", "pending_review")
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!pendingVersion) {
    throw new Error("No pending version found.");
  }

  if (decision === "reject") {
    await service()
      .from("work_versions")
      .update({
        status: "rejected",
        rejected_at: new Date().toISOString(),
      })
      .eq("id", pendingVersion.id);

    await service()
      .from("works")
      .update({ status: "rejected", updated_at: new Date().toISOString() })
      .eq("id", workId);
  } else {
    if (work.current_version_id) {
      await service()
        .from("work_versions")
        .update({
          status: "superseded",
          superseded_at: new Date().toISOString(),
        })
        .eq("id", work.current_version_id);
    }

    await service()
      .from("work_versions")
      .update({
        status: "approved",
        approved_at: new Date().toISOString(),
      })
      .eq("id", pendingVersion.id);

    await service()
      .from("works")
      .update({
        status: "approved",
        current_version_id: pendingVersion.id,
        primary_category: category ?? null,
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", workId);

    const { data: superseded } = await service()
      .from("work_versions")
      .select("id")
      .eq("work_id", workId)
      .eq("status", "superseded")
      .order("version_number", { ascending: false });

    const extra = (superseded ?? []).slice(KEEP_SUPERSEDED_VERSION_COUNT);
    if (extra.length > 0) {
      await service()
        .from("work_versions")
        .delete()
        .in(
          "id",
          extra.map((row) => row.id),
        );
    }
  }

  await service().from("moderation_actions").insert({
    work_id: workId,
    actor_id: teacher.id,
    action: decision,
    notes: notes ?? null,
  });

  revalidateTag("works-catalog", "max");
  revalidatePath("/teacher/review");
  revalidatePath("/studio");
}

export async function recordWorkView(workId: string, viewerId?: string | null) {
  await service().from("work_views").insert({
    work_id: workId,
    viewer_id: viewerId ?? null,
  });
}
