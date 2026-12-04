import { useMemo } from "react";

import { DAY_LEVELS } from "../../../components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.constants";

import type { DayLevelItem } from "../../../components/calendar-display/events-calendar/components/calendar-day-link/calendar-day-link.types";
import type { DayLevel } from "../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";
import type { UseDayLevelsResult } from "./use-day-levels.types";

// 🧩 Hook

/**
 * Lists the menu items a day can be shown at.
 */
export function useDayLevels(): UseDayLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const listDayLevelItems = (current: DayLevel): DayLevelItem[] => {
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
    };

    return { listDayLevelItems };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
