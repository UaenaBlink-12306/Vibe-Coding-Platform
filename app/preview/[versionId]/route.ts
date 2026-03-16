import { headers } from "next/headers";

import { composeRuntimeHtml, isAllowedPreviewHost } from "@/lib/runtime";
import { getVersionForPreview } from "@/lib/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ versionId: string }> },
) {
  const { versionId } = await params;
  const previewHost = (await headers()).get("host");

  if (!isAllowedPreviewHost(previewHost)) {
    return new Response("Preview host mismatch.", { status: 403 });
  }

  const version = await getVersionForPreview(versionId);
  if (!version || version.status !== "approved" || version.works?.status !== "approved") {
    return new Response("Version unavailable.", { status: 404 });
  }

  const html = composeRuntimeHtml({
    title: version.works?.title ?? "Preview",
    html: version.html,
    css: version.css,
    js: version.js,
  });

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=600",
      "X-Frame-Options": "SAMEORIGIN",
    },
  });
}
