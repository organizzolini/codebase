import type {
  DatePickerMode,
  GridMode,
} from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { CalendarViewName } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";

// 🏷️ Types

/**
 * Offers the picker its modes, resolves the one in use, and hints at its layout.
 */
export interface UsePickerModesResult {
  /**
   * What a layout that shows one unit says of a longer span: it opens on the start.
   */
  getLayoutHint: (
    view: CalendarViewName,
    mode: DatePickerMode,
  ) => string | undefined;
  /**
   * Whether a mode picks by a grid of cells rather than by days.
   */
  isGridMode: (mode: DatePickerMode) => mode is GridMode;
  /**
   * The modes a layout can show: none finer than the unit it draws.
   */
  listOfferedModes: (view: CalendarViewName) => DatePickerMode[];
  /**
   * The mode a layout keeps: the one asked for, or the smallest it offers.
   */
  resolveMode: (mode: DatePickerMode, view: CalendarViewName) => DatePickerMode;
  // TODO: Declare what the hook returns.
}
