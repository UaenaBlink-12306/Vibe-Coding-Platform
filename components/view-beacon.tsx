"use client";

import { useEffect } from "react";

export function ViewBeacon({ workId }: { workId: string }) {
  useEffect(() => {
    void fetch(`/api/works/${workId}/view`, { method: "POST" });
  }, [workId]);

  return null;
}
