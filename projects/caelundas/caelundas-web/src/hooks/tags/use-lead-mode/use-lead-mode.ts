import type { CalendarSymbols } from "../../../components/events/event-glyphs/calendar-symbols.types";
import type { TagLead } from "../../../components/events/tag-lead/tag-lead-icons.types";
import type { UseLeadModeResult } from "./use-lead-mode.types";

// 🧩 Hook

/**
 * Gives how a lead is drawn: an icon, a symbol as an icon of the glyphs setting, or its emoji as text.
 */
export function useLeadMode(
  lead: TagLead,
  symbols: CalendarSymbols,
): UseLeadModeResult {
  // 🪝 Hooks

  // 🏗 Setup
  let mode: UseLeadModeResult["mode"] = "icon";

  if (lead.kind !== "icon") {
    mode = symbols === "glyphs" ? "glyphs" : "emoji";
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mode };
}
