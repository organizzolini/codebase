import { useCallback } from "react";

import { OPENABLE_LEVELS } from "./use-time-label-levels.constants";

import type {
  TimeLabelLevel,
  TimeLabelLevelItem,
  UseTimeLabelLevelsResult,
} from "./use-time-label-levels.types";

// 🧩 Hook

/**
 * Gives the levels a time label's menu opens, the current one marked.
 */
export function useTimeLabelLevels(): UseTimeLabelLevelsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const listTimeLabelLevelItems = useCallback(
    (current: TimeLabelLevel): TimeLabelLevelItem[] =>
      OPENABLE_LEVELS.map(({ Icon, label, level }) => ({
        Icon,
        isCurrent: level === current,
        label: level === current ? `${label} (current)` : label,
        level,
      })),
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listTimeLabelLevelItems };
}
