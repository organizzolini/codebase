import { useMemo } from "react";

import type { UseEventOutlineResult } from "./use-event-outline.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * The outline of nested cards and pills.
 */
export function useEventOutline(): UseEventOutlineResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getEventOutline = (): CSSProperties => {
      return {
        // The theme tokens hold bare HSL components, so each is wrapped in hsl() or the whole value is invalid and the border falls back to the text color.
        borderColor:
          "color-mix(in oklab, hsl(var(--foreground)) 22%, transparent)",
      };
    };

    return { getEventOutline };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
