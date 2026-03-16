import { CATEGORY_OPTIONS } from "@/lib/constants";
import { getEnv } from "@/lib/env";
import { stripCodeLikeContent } from "@/lib/runtime";
import type { Category } from "@/lib/types";

type ChatMessage = {
  role: "system" | "user";
  content: string;
};

async function callDeepSeek(messages: ChatMessage[]) {
  const env = getEnv();

  if (!env.deepseekApiKey) {
    throw new Error("Missing DeepSeek API key.");
  }

  const response = await fetch(`${env.deepseekBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.deepseekApiKey}`,
    },
    body: JSON.stringify({
      model: env.deepseekModel,
      temperature: 0.2,
      messages,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`DeepSeek request failed with ${response.status}.`);
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return json.choices?.[0]?.message?.content ?? "";
}

export async function categorizeWork(input: {
  title: string;
  description: string;
  html: string;
  css: string;
  js: string;
}) {
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `You categorize small student-built HTML/CSS/JS apps.
Return strict JSON:
{"primaryCategory":"one of ${CATEGORY_OPTIONS.join(", ")}","tags":["3 to 8 short tags"],"summary":"max 180 chars","moderationNotes":"short note","confidence":0.0}
Do not include markdown.`,
    },
    {
      role: "user",
      content: JSON.stringify(input),
    },
  ];

  try {
    const text = await callDeepSeek(messages);
    const parsed = JSON.parse(text) as {
      primaryCategory: Category;
      tags: string[];
      summary: string;
      moderationNotes?: string;
      confidence?: number;
    };

    return {
      primaryCategory: CATEGORY_OPTIONS.includes(parsed.primaryCategory)
        ? parsed.primaryCategory
        : "Experimental",
      tags: parsed.tags.slice(0, 8),
      summary: parsed.summary.slice(0, 180),
      moderationNotes: parsed.moderationNotes?.slice(0, 300) ?? null,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : null,
    };
  } catch {
    return {
      primaryCategory: "Experimental" as Category,
      tags: ["student-built", "interactive"],
      summary: input.description.slice(0, 180) || `${input.title} is ready for review.`,
      moderationNotes: null,
      confidence: null,
    };
  }
}

export async function generateAdvice(input: {
  prompt: string;
  title: string;
  description: string;
  html: string;
  css: string;
  js: string;
  priorWorkSummary: string;
}) {
  const text = await callDeepSeek([
    {
      role: "system",
      content: `You are a critique assistant for student web projects.
Give concise, practical feedback only.
Never write code, code blocks, diffs, or pseudocode.
Focus on UX, structure, accessibility, polish, clarity, and next improvement steps.`,
    },
    {
      role: "user",
      content: JSON.stringify(input),
    },
  ]);

  return stripCodeLikeContent(text).trim();
}
