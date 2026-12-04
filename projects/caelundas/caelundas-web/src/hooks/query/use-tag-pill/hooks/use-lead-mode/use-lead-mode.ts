import { useMemo } from "react";

import type { CalendarSymbols } from "../../../../../components/calendar-events/event-glyphs/calendar-symbols.types";
import type { TagLead } from "../../../../../components/calendar-events/tag-pill-label/tag-pill-label.types";
import type { UseLeadModeResult } from "./use-lead-mode.types";

// 🧩 Hook

/**
 * Picks how a tag's lead shows.
 */
export function useLeadMode(): UseLeadModeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * How a lead is drawn: icon, glyphs or emoji.
     */
    const getLeadMode = (
      lead: TagLead,
      symbols: CalendarSymbols,
    ): "emoji" | "glyphs" | "icon" => {
      if (lead.kind === "icon") {
        return "icon";
      }

      return symbols === "glyphs" ? "glyphs" : "emoji";
    };

    return { getLeadMode };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
