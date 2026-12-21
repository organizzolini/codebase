import { DatePickerPanel } from "./components/date-picker-panel/date-picker-panel";

import type { CalendarDatePickerBinding } from "./calendar-date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The picker's days, and what closes it.
 */
export interface CalendarDatePickerProperties extends CalendarDatePickerBinding {
  /**
   * Drawn beneath the picker, such as the Weekday menu.
   */
  children?: ReactNode;
  className?: string;
  onClose: () => void;
}

// 🧩 Component

/**
 * Renders the picker of the layout's days, every pick applying at once, over whatever the date range holds beneath it.
 */
export function CalendarDatePicker(
  properties: Readonly<CalendarDatePickerProperties>,
): ReactNode {
  const { children, className, layout, onApply, onClose, range, timeZone } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-date-picker"
    >
      <DatePickerPanel
        layout={layout}
        onApply={onApply}
        onClose={onClose}
        range={range}
        timeZone={timeZone}
      />
      {children}
    </div>
  );
}
