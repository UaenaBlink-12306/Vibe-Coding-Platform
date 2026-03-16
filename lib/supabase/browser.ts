/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getEnv } from "@/lib/env";

let browserClient: ReturnType<typeof createBrowserClient<any>> | null = null;

export function createSupabaseBrowserClient() {
  if (browserClient) {
    return browserClient;
  }

  const env = getEnv();
  browserClient = createBrowserClient<any>(env.supabaseUrl, env.supabaseAnonKey);
  return browserClient;
}
