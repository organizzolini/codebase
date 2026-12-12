import { DAY_LEVELS } from "../../../components/layouts/layouts/components/calendar-day-link/calendar-day-link.constants";

import type { DayLevel } from "../../../components/layouts/layout-calendar-month/layout-calendar-month.types";
import type { DayLevelItem } from "../../../components/layouts/layouts/components/calendar-day-link/calendar-day-link.types";
import type { UseDayLevelsResult } from "./use-day-levels.types";

// 🧩 Hook

/**
 * Gives the day levels functions.
 */
export function useDayLevels(): UseDayLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listDayLevelItems };
}

// 🔏 Private Functions

/**
 * The menu items of a day shown at a level: every level, the current one marked.
 */
function listDayLevelItems(current: DayLevel): DayLevelItem[] {
  const items: DayLevelItem[] = [];

  for (const { Icon, label, level } of DAY_LEVELS) {
    items.push({
      Icon,
      isCurrent: level === current,
      label: level === current ? `${label} (current)` : label,
      level,
    });
  }

  return items;
}
