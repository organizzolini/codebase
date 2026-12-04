import { useMemo } from "react";

import {
  DATE_PICKER_MODES,
  LAYOUT_UNITS,
  MODE_RANKS,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.constants";

import type {
  DatePickerMode,
  GridMode,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UsePickerModesResult } from "./use-picker-modes.types";

// 🧩 Hook

/**
 * Offers the picker its modes, resolves the one in use, and hints at its layout.
 */
export function usePickerModes(): UsePickerModesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The modes a layout can show: none finer than the unit it draws.
     */
    const listOfferedModes = (view: CalendarViewName): DatePickerMode[] => {
      const minimum = MODE_RANKS[LAYOUT_UNITS[view] ?? "day"];
      const modes: DatePickerMode[] = [];

      for (const option of DATE_PICKER_MODES) {
        if (MODE_RANKS[option.id] >= minimum) {
          modes.push(option.id);
        }
      }

      return modes;
    };
    /**
     * The mode a layout keeps: the one asked for, or the smallest it offers.
     */
    const resolveMode = (
      mode: DatePickerMode,
      view: CalendarViewName,
    ): DatePickerMode => {
      const offered = listOfferedModes(view);

      return offered.includes(mode) ? mode : (offered[0] ?? "day");
    };
    /**
     * Whether a mode picks by a grid of cells rather than by days.
     */
    const isGridMode = (mode: DatePickerMode): mode is GridMode => {
      return mode !== "day" && mode !== "week";
    };
    /**
     * What a layout that shows one unit says of a longer span: it opens on the start.
     */
    const getLayoutHint = (
      view: CalendarViewName,
      mode: DatePickerMode,
    ): string | undefined => {
      const unit = LAYOUT_UNITS[view];

      if (unit === undefined || MODE_RANKS[mode] <= MODE_RANKS[unit]) {
        return undefined;
      }

      return `The ${view} view shows the ${unit} of the start.`;
    };

    return { getLayoutHint, isGridMode, listOfferedModes, resolveMode };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
