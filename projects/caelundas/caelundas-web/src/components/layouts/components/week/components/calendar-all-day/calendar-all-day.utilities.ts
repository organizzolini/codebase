import type { AllDayMode } from "./calendar-all-day.types";

// 🌎 Public Functions

/**
 * Reads a link value as a state: `c` and `e` name the ends, anything else the groups.
 */
export function parseAllDayMode(value: unknown): AllDayMode | undefined {
  if (value === "c") {
    return "contracted";
  }

  return value === "e" ? "expanded" : undefined;
}

/**
 * Writes a state as the link's value: the groups are the default, so none.
 */
export function toAllDaySearch(mode: AllDayMode): "c" | "e" | undefined {
  if (mode === "contracted") {
    return "c";
  }

  return mode === "expanded" ? "e" : undefined;
}

// 🔏 Private Functions
