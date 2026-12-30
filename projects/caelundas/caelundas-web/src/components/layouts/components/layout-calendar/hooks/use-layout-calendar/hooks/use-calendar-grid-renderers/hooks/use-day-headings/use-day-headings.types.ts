import type { GridLayoutName } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { AllDayMode } from "../../../../../../components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../../../../../../layout-calendar.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * The all-day row's state, and what a heading's menu opens.
 */
export interface UseDayHeadingsProperties {
  allDayMode: AllDayMode;
  /**
   * The layout shown, a change of which drops each day's own state.
   */
  layout: GridLayoutName;
  onAllDayModeChange: ((mode: AllDayMode) => void) | undefined;
  onOpenDay: DayOpener | undefined;
  timeZone: string;
}

/**
 * What draws the headings, and their columns' states.
 */
export interface UseDayHeadingsResult {
  /**
   * Sets the whole row's state, dropping each day's own.
   */
  changeRowMode: (mode: AllDayMode) => void;
  /**
   * A day's state: its own, else the row's.
   */
  getDayMode: (day: string) => AllDayMode;
  /**
   * A week's or day's heading as a button stepping its all-day column; nothing for any other, which the calendar draws itself.
   */
  renderDayHeader: (heading: { day: Date; view: string }) => ReactNode;
}
