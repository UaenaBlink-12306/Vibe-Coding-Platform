import { z } from "zod";

import { CATEGORY_OPTIONS, MAX_SOURCE_BYTES } from "@/lib/constants";

const forbiddenPatterns = [
  /<script[^>]+src=/i,
  /<link[^>]+href=/i,
  /fetch\s*\(/i,
  /XMLHttpRequest/i,
  /new\s+WebSocket/i,
  /navigator\.sendBeacon/i,
  /import\s*\(/i,
  /https?:\/\//i,
];

export const draftPayloadSchema = z.object({
  workId: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().max(300).optional().nullable(),
  instructions: z.string().trim().max(600).optional().nullable(),
  html: z.string().default(""),
  css: z.string().default(""),
  js: z.string().default(""),
  sourceMode: z.enum(["editor", "upload"]).default("editor"),
});

export const submitPayloadSchema = z.object({
  submissionNotes: z.string().trim().max(300).optional().nullable(),
});

export const advicePayloadSchema = z.object({
  workId: z.string().uuid().optional().nullable(),
  prompt: z.string().trim().min(5).max(500),
  html: z.string().default(""),
  css: z.string().default(""),
  js: z.string().default(""),
});

export const reviewPayloadSchema = z.object({
  decision: z.enum(["approve", "reject"]),
  category: z.enum(CATEGORY_OPTIONS).optional(),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const commentPayloadSchema = z.object({
  content: z.string().trim().min(1).max(600),
});

export const reportPayloadSchema = z.object({
  workId: z.string().uuid(),
  reason: z.string().trim().min(10).max(500),
});

export function validateRuntimeSource(html: string, css: string, js: string) {
  const byteLength = Buffer.byteLength(`${html}${css}${js}`, "utf8");

  if (byteLength > MAX_SOURCE_BYTES) {
    throw new Error("The total HTML, CSS, and JS size must stay under 500 KB.");
  }

  const blocks = [html, css, js];
  const forbidden = forbiddenPatterns.find((pattern) =>
    blocks.some((block) => pattern.test(block)),
  );

  if (forbidden) {
    throw new Error(
      "Projects must be self-contained. External scripts, network calls, or linked stylesheets are not allowed.",
    );
  }
}
