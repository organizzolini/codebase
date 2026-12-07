import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { DatePickerPanel } from "./components/date-picker-panel/date-picker-panel";

import type { LayoutName } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { DateRangeValue } from "./calendar-date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days shown, whether it is open, and its handlers.
 */
export interface CalendarDatePickerProperties {
  className?: string;
  /**
   * The layout shown, which limits the modes offered.
   */
  layout?: LayoutName | undefined;
  onApply: (range: DateRangeValue) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  range: DateRangeValue;
  timeZone: string;
  /**
   * The text the picker opens from, the period's title.
   */
  title?: ReactNode;
  /**
   * Styles the title's button.
   */
  triggerClassName?: string;
}

// 🧩 Component

/**
 * Renders the title as a button opening a popover to pick the layout's days.
 */
export function CalendarDatePicker(
  properties: Readonly<CalendarDatePickerProperties>,
): ReactNode {
  const {
    className,
    layout,
    onApply,
    onOpenChange,
    open,
    range,
    timeZone,
    title,
    triggerClassName,
  } = properties;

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
      <Popover
        onOpenChange={onOpenChange}
        open={open}
      >
        <PopoverTrigger
          render={
            <button
              className={triggerClassName}
              type="button"
            />
          }
        >
          {title}
        </PopoverTrigger>
        <PopoverContent
          aria-label="Pick dates"
          className="w-auto max-w-[95vw] gap-0 p-0"
          sideOffset={8}
        >
          <DatePickerPanel
            layout={layout}
            onApply={onApply}
            onClose={() => {
              onOpenChange(false);
            }}
            range={range}
            timeZone={timeZone}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
