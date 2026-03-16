import { getEnv, getPreviewOrigin } from "@/lib/env";

export function stripCodeLikeContent(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, "[The AI attempted to write code here. Write the code yourself.]")
    .replace(/`[^`]+`/g, "[inline code removed]");
}

export function buildPreviewUrl(versionId: string) {
  return `${getPreviewOrigin()}/preview/${versionId}`;
}

export function isAllowedPreviewHost(host: string | null) {
  if (!host) {
    return false;
  }

  const previewOrigin = new URL(getEnv().previewSiteUrl);
  if (process.env.NODE_ENV !== "production") {
    return true;
  }

  return host === previewOrigin.host;
}

export function composeRuntimeHtml({
  title,
  html,
  css,
  js,
}: {
  title: string;
  html: string;
  css: string;
  js: string;
}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; media-src 'none'; frame-src 'none';"
    />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      :root { color-scheme: light; }
      html, body { margin: 0; min-height: 100%; background: #faf7ef; color: #0f172a; font-family: system-ui, sans-serif; }
      body { overflow: auto; }
      ${css}
    </style>
  </head>
  <body>
    ${html}
    <script>
      try {
        ${js}
      } catch (error) {
        const pre = document.createElement("pre");
        pre.textContent = "Runtime error:\\n" + (error instanceof Error ? error.message : String(error));
        pre.style.cssText = "margin:16px;padding:16px;background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;color:#9f1239;font-family:monospace;white-space:pre-wrap;";
        document.body.appendChild(pre);
      }
    </script>
  </body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
