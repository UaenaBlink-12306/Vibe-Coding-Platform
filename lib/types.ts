import type {
  CATEGORY_OPTIONS,
  ROLE_OPTIONS,
  VERSION_STATUSES,
  WORK_STATUSES,
} from "@/lib/constants";

export type Role = (typeof ROLE_OPTIONS)[number];
export type WorkStatus = (typeof WORK_STATUSES)[number];
export type VersionStatus = (typeof VERSION_STATUSES)[number];
export type Category = (typeof CATEGORY_OPTIONS)[number];

export type WorkSource = {
  html: string;
  css: string;
  js: string;
};

export type Viewer = {
  id: string;
  email: string | null;
  role: Role;
  displayName: string | null;
};

export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: Role;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type WorkSummary = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: WorkStatus;
  primary_category: Category | null;
  tags: string[];
  summary: string | null;
  author_id: string;
  author_name: string | null;
  like_count: number;
  comment_count: number;
  view_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  current_version_id: string | null;
};

export type WorkVersionRecord = WorkSource & {
  id: string;
  work_id: string;
  version_number: number;
  status: VersionStatus;
  source_mode: "editor" | "upload" | "restore";
  submission_notes: string | null;
  created_by: string;
  created_at: string;
  approved_at: string | null;
  rejected_at: string | null;
  superseded_at: string | null;
};

export type WorkDraftRecord = WorkSource & {
  id: string;
  work_id: string;
  title: string;
  description: string | null;
  instructions: string | null;
  updated_at: string;
};

export type WorkDetail = WorkSummary & {
  instructions: string | null;
  currentVersion: WorkVersionRecord | null;
  versions: WorkVersionRecord[];
  draft: WorkDraftRecord | null;
  comments: CommentRecord[];
  classification: ClassificationRecord | null;
  viewerHasLiked: boolean;
  ownerContext: {
    canEdit: boolean;
    canReview: boolean;
    canComment: boolean;
  };
};

export type CommentRecord = {
  id: string;
  work_id: string;
  user_id: string;
  author_name: string | null;
  content: string;
  is_hidden: boolean;
  created_at: string;
};

export type ClassificationRecord = {
  id: string;
  work_id: string;
  primary_category: Category;
  tags: string[];
  summary: string;
  moderation_notes: string | null;
  confidence: number | null;
  created_at: string;
  updated_at: string;
};

export type ReviewQueueItem = WorkSummary & {
  pendingVersion: WorkVersionRecord | null;
  classification: ClassificationRecord | null;
};

export type AdviceRecord = {
  id: string;
  work_id: string | null;
  user_id: string;
  prompt: string;
  response: string;
  created_at: string;
};
