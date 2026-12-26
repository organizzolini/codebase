import type { CalendarSymbols } from "../../../event-glyphs/calendar-symbols.types";
import type { AttributeLead } from "../../attribute-lead-icons.types";
import type { UseLeadModeResult } from "./use-lead-mode.types";

// 🧩 Hook

/**
 * Gives how a lead is drawn: an icon, a symbol as an icon of the glyphs setting, or its emoji as text.
 */
export function useLeadMode(
  lead: AttributeLead,
  symbols: CalendarSymbols,
): UseLeadModeResult {
  // 🪝 Hooks

  // 🏗 Setup
  let mode: UseLeadModeResult["mode"] = "icon";

  if (lead.kind !== "icon") {
    // A symbol with no emoji is its icon under either setting.
    mode = symbols === "glyphs" || lead.value === "" ? "glyphs" : "emoji";
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mode };
}
