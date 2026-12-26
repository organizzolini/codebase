import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** The grouping with a level made the innermost. */
export function moveToEnd(
  { levels }: LevelsGrouping,
  id: string,
): LevelsGrouping {
  return { levels: [...levels.filter((held) => held !== id), id] };
}

// 🔏 Private Functions
