import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

import { getViewer } from "@/lib/auth";

import { SiteShell } from "@/components/site-shell";

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Vibe Coding Platform",
  description: "A moderated platform for student-built HTML/CSS/JS apps.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const viewer = await getViewer();

  return (
    <html lang="en">
      <body className={`${display.variable} ${mono.variable} font-sans antialiased`}>
        <SiteShell viewer={viewer}>{children}</SiteShell>
      </body>
    </html>
  );
}
