import { useCallback } from "react";

import {
  DERIVED_PERIOD_ICONS,
  PERIODS_BY_SLUG,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";

import type { UseLevelIconsResult } from "./use-level-icons.types";

// 🧩 Hook

/**
 * Names the icon of each grouping level's field.
 */
export function useLevelIcons(): UseLevelIconsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The icon of each grouping level's field, for a derived field such as a period.
  const getLevelIcons = useCallback(
    (levelsKey: string): (string | undefined)[] => {
      const icons: (string | undefined)[] = [];

      for (const field of levelsKey === "" ? [] : levelsKey.split("|")) {
        icons.push(DERIVED_PERIOD_ICONS[PERIODS_BY_SLUG.get(field) ?? ""]);
      }

      return icons;
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getLevelIcons };
}
