"use client";

import { startTransition, useOptimistic, useState } from "react";
import { Heart } from "lucide-react";

import { Button } from "./ui";

export function WorkLikeButton({
  workId,
  initialCount,
  initialLiked,
  disabled,
}: {
  workId: string;
  initialCount: number;
  initialLiked: boolean;
  disabled: boolean;
}) {
  const [state, setState] = useState({ count: initialCount, liked: initialLiked });
  const [optimisticState, addOptimistic] = useOptimistic(
    state,
    (current, next: { liked: boolean }) => ({
      liked: next.liked,
      count: current.count + (next.liked ? 1 : -1),
    }),
  );

  return (
    <Button
      variant={optimisticState.liked ? "solid" : "outline"}
      disabled={disabled}
      onClick={() => {
        const nextLiked = !state.liked;
        addOptimistic({ liked: nextLiked });
        startTransition(async () => {
          const response = await fetch(`/api/works/${workId}/like`, { method: "POST" });
          const result = (await response.json()) as { liked: boolean };
          setState((current) => ({
            liked: result.liked,
            count: current.count + (result.liked === current.liked ? 0 : result.liked ? 1 : -1),
          }));
        });
      }}
      className="gap-2"
    >
      <Heart className="h-4 w-4" />
      {optimisticState.count} {optimisticState.liked ? "Liked" : "Like"}
    </Button>
  );
}
