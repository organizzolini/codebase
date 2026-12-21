import { useCallback } from "react";

import { CARD_BOX_CLASS_NAMES } from "../../components/layout-calendar/components/event-group-calendar/event-group-calendar.constants";
import { useNameTint } from "../use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../use-name-tint/use-name-tint.constants";

import { useEventOutline } from "./hooks/use-event-outline/use-event-outline";

import type { CalendarCardBox } from "../../components/layout-calendar/components/event-group-calendar/event-group-calendar.types";
import type { UseOpenGroupsResult } from "./use-open-groups.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
 */
export function useOpenGroups(): UseOpenGroupsResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup
  const getCardClassName = useCallback(
    (isOpen: boolean, nested: boolean, box?: CalendarCardBox): string => {
      if (box !== undefined) {
        return CARD_BOX_CLASS_NAMES[box];
      }

      if (!isOpen) {
        return "max-w-full min-w-0";
      }

      return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "w-fit max-w-full min-w-[min(14rem,100%)] flex-none" : "w-fit max-w-[min(100%,86rem)]"}`;
    },
    [],
  );

  const getCardStyle = useCallback(
    (color: null | string): CSSProperties => ({
      ...getNameTint(color, NAME_TINT_PERCENT),
      ...getEventOutline(),
    }),
    [getEventOutline, getNameTint],
  );

  const getCalendarCardStyle = useCallback(
    (
      isOpen: boolean,
      color: string | undefined,
      box?: CalendarCardBox,
    ): CSSProperties =>
      // The calendar's own box colors a whole block.
      box === "span" || (isOpen && box === undefined)
        ? getCardStyle(color ?? null)
        : {},
    [getCardStyle],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCalendarCardStyle,
    getCardClassName,
    getCardStyle,
  };
}
