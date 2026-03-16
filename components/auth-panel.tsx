"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Viewer } from "@/lib/types";

import { Button, Input } from "./ui";

export function AuthPanel({ viewer }: { viewer: Viewer | null }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (viewer) {
    return (
      <div className="flex items-center gap-3 rounded-full bg-white/80 px-3 py-2 shadow-sm ring-1 ring-black/5 backdrop-blur">
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">
            {viewer.displayName ?? viewer.email ?? "Signed in"}
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            {viewer.role}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setPending(true);
            startTransition(async () => {
              const supabase = createSupabaseBrowserClient();
              await supabase.auth.signOut();
              router.refresh();
              setPending(false);
            });
          }}
          disabled={pending}
        >
          Sign out
        </Button>
      </div>
    );
  }

  async function handleSubmit() {
    setPending(true);
    setMessage(null);

    const supabase = createSupabaseBrowserClient();
    const method =
      mode === "signin"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                display_name: email.split("@")[0],
              },
            },
          });

    const { error } = await method;
    setPending(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      mode === "signin"
        ? "Signed in. Refreshing your workspace."
        : "Account created. Check email verification if Supabase requires it.",
    );
    router.refresh();
  }

  return (
    <div className="rounded-[2rem] bg-white p-4 shadow-lg ring-1 ring-black/5">
      <div className="mb-3 flex gap-2">
        <Button variant={mode === "signin" ? "solid" : "ghost"} onClick={() => setMode("signin")}>
          Sign in
        </Button>
        <Button variant={mode === "signup" ? "solid" : "ghost"} onClick={() => setMode("signup")}>
          Create account
        </Button>
      </div>
      <div className="space-y-3">
        <Input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
        />
        <Input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
        />
        <Button onClick={handleSubmit} disabled={pending || !email || !password} className="w-full">
          {pending ? "Working..." : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </div>
    </div>
  );
}
