import { extractOrigin } from "@/lib/utils";

const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  deepseekApiKey: process.env.DEEPSEEK_API_KEY ?? "",
  deepseekModel: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com/v1",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  previewSiteUrl:
    process.env.NEXT_PUBLIC_PREVIEW_SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000",
  cronSecret: process.env.CRON_SECRET ?? "",
  firstAdminEmail: process.env.FIRST_ADMIN_EMAIL ?? "",
};

export function getEnv() {
  return env;
}

export function hasSupabaseConfig() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey && env.serviceRoleKey);
}

export function getPreviewOrigin() {
  return extractOrigin(env.previewSiteUrl) ?? "http://localhost:3000";
}

export function getSiteOrigin() {
  return extractOrigin(env.siteUrl) ?? "http://localhost:3000";
}
