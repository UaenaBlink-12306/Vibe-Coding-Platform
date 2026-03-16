import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { Role, Viewer } from "@/lib/types";

export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const service = createSupabaseServiceClient();
  const { data: profile } = await service
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? null,
    role: (profile?.role as Role | undefined) ?? "student",
    displayName: profile?.display_name ?? null,
  };
}

export async function requireViewer() {
  const viewer = await getViewer();

  if (!viewer) {
    throw new Error("You must be signed in to do that.");
  }

  return viewer;
}

export async function requireTeacher() {
  const viewer = await requireViewer();

  if (!["teacher", "admin"].includes(viewer.role)) {
    throw new Error("Teacher access required.");
  }

  return viewer;
}
