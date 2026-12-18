import type { EventLabel } from "../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.types";
import type { UseCardGlyphsResult } from "./use-card-glyphs.types";

// 🧩 Hook

/**
 * Gives the symbols a card draws above the name: the event's own, none for a marker of several or a name alone.
 */
export function useCardGlyphs(
  label: undefined | { details?: string; name: string },
  eventLabel: EventLabel,
): UseCardGlyphsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const glyphs =
    label === undefined && eventLabel.glyphs !== eventLabel.name
      ? eventLabel.glyphs
      : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { glyphs };
}
