import { useCallback, useMemo } from "react";

import { CLICK_TARGETS } from "./use-time-label.constants";

import type { DayLevel } from "../../../components/layouts/layout-calendar-month/layout-calendar-month.types";
import type {
  UseTimeLabelProperties,
  UseTimeLabelResult,
} from "./use-time-label.types";

// 🧩 Hook

/**
 * Gives a time label what a click and its menu open through its opener.
 */
export function useTimeLabel(
  properties: Readonly<UseTimeLabelProperties>,
): UseTimeLabelResult {
  const { day, level, opener } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const clickTarget = CLICK_TARGETS[level];

  // 💪 Handlers
  const handleOpenLevel = useCallback(
    (target: DayLevel) => {
      opener?.(target, day);
    },
    [day, opener],
  );
  const handleOpen = useMemo(
    () =>
      opener === undefined || clickTarget === undefined
        ? undefined
        : () => {
            handleOpenLevel(clickTarget);
          },
    [clickTarget, handleOpenLevel, opener],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleOpen,
    handleOpenLevel: opener === undefined ? undefined : handleOpenLevel,
  };
}
