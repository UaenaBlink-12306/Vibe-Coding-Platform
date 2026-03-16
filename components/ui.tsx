"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "solid",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "solid" | "ghost" | "outline" | "danger";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "solid" && "bg-slate-950 text-white hover:bg-slate-800",
        variant === "ghost" && "bg-transparent text-slate-800 hover:bg-slate-100",
        variant === "outline" &&
          "border border-slate-300 bg-white text-slate-900 hover:border-slate-900",
        variant === "danger" && "bg-rose-600 text-white hover:bg-rose-500",
        className,
      )}
      {...props}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100",
        props.className,
      )}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-28 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100",
        props.className,
      )}
    />
  );
}

export function Badge({
  children,
  tone = "neutral",
}: React.PropsWithChildren<{ tone?: "neutral" | "accent" | "success" }>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide",
        tone === "neutral" && "bg-slate-100 text-slate-700",
        tone === "accent" && "bg-amber-100 text-amber-900",
        tone === "success" && "bg-emerald-100 text-emerald-900",
      )}
    >
      {children}
    </span>
  );
}
