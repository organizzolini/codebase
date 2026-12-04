import { useMemo } from "react";

import type { EventLabel } from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";
import type { UseCardGlyphsResult } from "./use-card-glyphs.types";

// 🧩 Hook

/**
 * Picks the symbols a card draws above its name.
 */
export function useCardGlyphs(): UseCardGlyphsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getCardGlyphs = (
      label: undefined | { details?: string; name: string },
      eventLabel: EventLabel,
    ): string | undefined => {
      return label === undefined && eventLabel.glyphs !== eventLabel.name
        ? eventLabel.glyphs
        : undefined;
    };

    return { getCardGlyphs };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
