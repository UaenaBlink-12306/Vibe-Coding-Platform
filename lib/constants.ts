export const CATEGORY_OPTIONS = [
  "Games",
  "Productivity",
  "Education",
  "Creative",
  "Utilities",
  "Storytelling",
  "Data Visualization",
  "Experimental",
] as const;

export const WORK_STATUSES = [
  "draft",
  "pending_review",
  "approved",
  "rejected",
  "archived",
] as const;

export const VERSION_STATUSES = [
  "pending_review",
  "approved",
  "rejected",
  "superseded",
  "pruned",
] as const;

export const ROLE_OPTIONS = ["student", "teacher", "admin"] as const;

export const MAX_SOURCE_BYTES = 500 * 1024;
export const MAX_TAGS = 8;
export const KEEP_SUPERSEDED_VERSION_COUNT = 5;
