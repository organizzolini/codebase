import { useCallback, useMemo } from "react";

import { CLICK_TARGETS } from "./use-time-label.constants";

import type { TimeLabelLevel } from "../../components/time-label-menu/hooks/use-time-label-levels/use-time-label-levels.types";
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
    (target: TimeLabelLevel) => {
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
