/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@supabase/supabase-js";

import { getEnv } from "@/lib/env";

let serviceClient: ReturnType<typeof createClient<any>> | null = null;

export function createSupabaseServiceClient() {
  if (serviceClient) {
    return serviceClient;
  }

  const env = getEnv();
  serviceClient = createClient<any>(env.supabaseUrl, env.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return serviceClient;
}
