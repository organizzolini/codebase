import { useMemo } from "react";

import { readDates } from "@codebase/presentation";

import {
  formatCalendarDate,
  parseCalendarDate,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { readDateView } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { DEFAULT_ANCHOR } from "../../layouts-skeleton.constants";
import { useLayouts } from "../use-index-parts/hooks/use-layouts/use-layouts";

import type {
  UseSkeletonDaysOptions,
  UseSkeletonDaysResult,
} from "./use-skeleton-days.types";

// 🧩 Hook

/**
 * Reads the days a layout opens on from the link alone, before any event is read.
 */
export function useSkeletonDays(
  options: Readonly<UseSkeletonDaysOptions>,
): UseSkeletonDaysResult {
  const { isHydrated, layout, rules } = options;

  // 🪝 Hooks
  const { readTimeZone } = useLayouts();

  // 🏗 Setup
  const { anchor, scale, today } = useMemo(() => {
    if (!isHydrated) {
      return {
        anchor: DEFAULT_ANCHOR,
        scale: DEFAULT_TIMELINE_SCALE,
        today: undefined,
      };
    }

    const now = new Date();
    const { day, scale: linkScale = DEFAULT_TIMELINE_SCALE } = readDateView(
      readDates(rules),
      layout,
    );

    return {
      anchor: parseCalendarDate(day, now),
      scale: linkScale,
      // The data's zone is not read yet.
      today: formatCalendarDate(now, readTimeZone(null)),
    };
  }, [isHydrated, layout, readTimeZone, rules]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { anchor, scale, today };
}
