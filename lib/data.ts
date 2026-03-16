import { unstable_cache } from "next/cache";

import { KEEP_SUPERSEDED_VERSION_COUNT } from "@/lib/constants";
import { getPreviewOrigin } from "@/lib/env";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type {
  ClassificationRecord,
  CommentRecord,
  ReviewQueueItem,
  Viewer,
  WorkDetail,
  WorkDraftRecord,
  WorkSummary,
  WorkVersionRecord,
} from "@/lib/types";

const service = () => createSupabaseServiceClient();

function toWorkSummary(row: Record<string, unknown>): WorkSummary {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    description: (row.description as string | null) ?? null,
    status: row.status as WorkSummary["status"],
    primary_category: (row.primary_category as WorkSummary["primary_category"]) ?? null,
    tags: (row.tags as string[] | null) ?? [],
    summary: (row.summary as string | null) ?? null,
    author_id: String(row.author_id),
    author_name: (row.author_name as string | null) ?? null,
    like_count: Number(row.like_count ?? 0),
    comment_count: Number(row.comment_count ?? 0),
    view_count: Number(row.view_count ?? 0),
    published_at: (row.published_at as string | null) ?? null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    current_version_id: (row.current_version_id as string | null) ?? null,
  };
}

export const listApprovedWorks = unstable_cache(
  async () => {
    const { data, error } = await service()
      .from("works_catalog")
      .select("*")
      .eq("status", "approved")
      .order("published_at", { ascending: false });

    if (error) {
      return [];
    }

    return (data ?? []).map((row) => toWorkSummary(row));
  },
  ["works-catalog"],
  { revalidate: 300, tags: ["works-catalog"] },
);

export async function getWorkBySlug(slug: string, viewer: Viewer | null): Promise<WorkDetail | null> {
  const { data: workRow } = await service()
    .from("works_catalog")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!workRow) {
    return null;
  }

  const work = toWorkSummary(workRow);
  const canEdit = viewer?.id === work.author_id;
  const canReview = Boolean(viewer && ["teacher", "admin"].includes(viewer.role));
  const canComment = Boolean(viewer);

  const [
    { data: versionRows },
    { data: workRowWithInstructions },
    { data: draftRow },
    { data: commentRows },
    { data: classRow },
    { data: likeRow },
  ] = await Promise.all([
      service()
        .from("work_versions")
        .select("*")
        .eq("work_id", work.id)
        .order("version_number", { ascending: false }),
      service().from("works").select("instructions").eq("id", work.id).maybeSingle(),
      service().from("work_drafts").select("*").eq("work_id", work.id).maybeSingle(),
      service()
        .from("comments")
        .select("id, work_id, user_id, content, is_hidden, created_at, profiles(display_name)")
        .eq("work_id", work.id)
        .order("created_at", { ascending: true }),
      service()
        .from("work_ai_classifications")
        .select("*")
        .eq("work_id", work.id)
        .maybeSingle(),
      viewer
        ? service()
            .from("likes")
            .select("id")
            .eq("work_id", work.id)
            .eq("user_id", viewer.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const versions = (versionRows ?? []) as WorkVersionRecord[];
  const currentVersion =
    versions.find((version) => version.id === work.current_version_id) ??
    versions.find((version) => version.status === "approved") ??
    null;

  const comments: CommentRecord[] = (commentRows ?? [])
    .map((row) => ({
      id: String(row.id),
      work_id: String(row.work_id),
      user_id: String(row.user_id),
      author_name:
        (Array.isArray(row.profiles)
          ? row.profiles[0]?.display_name
          : (row.profiles as { display_name?: string } | null)?.display_name) ?? null,
      content: String(row.content),
      is_hidden: Boolean(row.is_hidden),
      created_at: String(row.created_at),
    }))
    .filter(
      (comment) =>
        !comment.is_hidden || viewer?.id === comment.user_id || ["teacher", "admin"].includes(viewer?.role ?? ""),
    );

  return {
    ...work,
    instructions: (workRowWithInstructions?.instructions as string | null) ?? null,
    currentVersion,
    versions,
    draft: (draftRow as WorkDraftRecord | null) ?? null,
    comments,
    classification: (classRow as ClassificationRecord | null) ?? null,
    viewerHasLiked: Boolean(likeRow),
    ownerContext: {
      canEdit,
      canReview,
      canComment,
    },
  };
}

export async function listWorksByOwner(ownerId: string) {
  const { data, error } = await service()
    .from("works_catalog")
    .select("*")
    .eq("author_id", ownerId)
    .order("updated_at", { ascending: false });

  if (error) {
    return [];
  }

  return (data ?? []).map((row) => toWorkSummary(row));
}

export async function getEditableWork(workId: string) {
  const { data } = await service()
    .from("works_catalog")
    .select("*")
    .eq("id", workId)
    .maybeSingle();

  if (!data) {
    return null;
  }

  const { data: draft } = await service()
    .from("work_drafts")
    .select("*")
    .eq("work_id", workId)
    .maybeSingle();

  const { data: versions } = await service()
    .from("work_versions")
    .select("*")
    .eq("work_id", workId)
    .order("version_number", { ascending: false });

  return {
    work: toWorkSummary(data),
    draft: (draft as WorkDraftRecord | null) ?? null,
    versions: (versions as WorkVersionRecord[] | null) ?? [],
    previewOrigin: getPreviewOrigin(),
  };
}

export async function listReviewQueue(): Promise<ReviewQueueItem[]> {
  const { data, error } = await service()
    .from("works_catalog")
    .select("*")
    .eq("status", "pending_review")
    .order("updated_at", { ascending: true });

  if (error) {
    return [];
  }

  const rows = (data ?? []).map((row) => toWorkSummary(row));
  return Promise.all(
    rows.map(async (row) => {
      const [{ data: pendingVersion }, { data: classification }] = await Promise.all([
        service()
          .from("work_versions")
          .select("*")
          .eq("work_id", row.id)
          .eq("status", "pending_review")
          .order("version_number", { ascending: false })
          .limit(1)
          .maybeSingle(),
        service()
          .from("work_ai_classifications")
          .select("*")
          .eq("work_id", row.id)
          .maybeSingle(),
      ]);

      return {
        ...row,
        pendingVersion: (pendingVersion as WorkVersionRecord | null) ?? null,
        classification: (classification as ClassificationRecord | null) ?? null,
      };
    }),
  );
}

export async function getVersionForPreview(versionId: string) {
  const { data } = await service()
    .from("work_versions")
    .select("*, works(title, status)")
    .eq("id", versionId)
    .maybeSingle();

  return data as
    | (WorkVersionRecord & {
        works: {
          title: string;
          status: string;
        } | null;
      })
    | null;
}

export async function pruneSupersededVersions() {
  const { data } = await service()
    .from("work_versions")
    .select("id, work_id, version_number, status")
    .eq("status", "superseded")
    .order("version_number", { ascending: false });

  if (!data) {
    return 0;
  }

  const grouped = new Map<string, Array<{ id: string; version_number: number }>>();
  for (const row of data) {
    const items = grouped.get(String(row.work_id)) ?? [];
    items.push({ id: String(row.id), version_number: Number(row.version_number) });
    grouped.set(String(row.work_id), items);
  }

  let deleted = 0;
  for (const [, versions] of grouped) {
    const stale = versions.slice(KEEP_SUPERSEDED_VERSION_COUNT);
    if (stale.length === 0) {
      continue;
    }

    const ids = stale.map((item) => item.id);
    const { error } = await service().from("work_versions").delete().in("id", ids);
    if (!error) {
      deleted += ids.length;
    }
  }

  return deleted;
}
