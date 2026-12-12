import { useLayoutEffect, useState } from "react";

import {
  FIT_GAP,
  FIT_MORE_WIDTH,
} from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.constants";

import { useAllDay } from "./hooks/use-all-day/use-all-day";

import type { UseLayoutCalendarFittingCountResult } from "./use-layout-calendar-fitting-count.types";
import type { RefObject as ReferenceObject } from "react";

// 🧩 Hook

/**
 * Counts the `data-fit-item` pills of a row that fit its width before a "+N" button.
 */
export function useLayoutCalendarFittingCount(
  reference: ReferenceObject<HTMLElement | null>,
  itemCount: number,
): UseLayoutCalendarFittingCountResult {
  // 🪝 Hooks
  const { getFittingCount } = useAllDay();
  const [count, setCount] = useState(itemCount);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    const element = reference.current;
    const measure = (): void => {
      const widths: number[] = [];

      // A loop rather than a mapping callback keeps the call stack shallow.
      for (const item of element?.querySelectorAll<HTMLElement>(
        "[data-fit-item]",
      ) ?? []) {
        widths.push(item.offsetWidth);
      }

      setCount(
        getFittingCount(widths, element?.clientWidth ?? 0, {
          gap: FIT_GAP,
          moreWidth: FIT_MORE_WIDTH,
        }),
      );
    };

    measure();

    // A test environment without observers keeps what the first measure found.
    const observer =
      element !== null && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : undefined;

    if (element !== null) {
      observer?.observe(element);
    }

    return () => {
      observer?.disconnect();
    };
  }, [itemCount, reference]);

  // 🎁 Result
  return { count };
}
