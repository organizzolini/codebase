import { Button } from "@codebase/presentation";

import { useCalendarDatePicker } from "../../../../../../../../../layouts/hooks/use-calendar-date-picker/use-calendar-date-picker";
import { DATE_PICKER_MODES } from "../../../../../../../../../layouts/hooks/use-calendar-date-picker/use-calendar-date-picker.constants";

import type { LayoutName } from "../../../../../../../../../layouts/hooks/use-layout-parameters/layout-names.types";
import type { DatePickerMode } from "../../calendar-date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The mode picked, the layout, and the handler for another mode.
 */
export interface DatePickerModesProperties {
  className?: string;
  /**
   * The layout whose modes show; all when absent.
   */
  layout?: LayoutName | undefined;
  mode: DatePickerMode;
  onModeChange: (mode: DatePickerMode) => void;
}

// 🧩 Component

/**
 * Renders the strip of modes, from Day to Year, that sets how a click picks days.
 */
export function DatePickerModes(
  properties: Readonly<DatePickerModesProperties>,
): ReactNode {
  const { className, layout = "table", mode, onModeChange } = properties;

  // 🪝 Hooks
  const { listOfferedModes } = useCalendarDatePicker();

  // 🏗 Setup
  const offered = listOfferedModes(layout);
  const options = DATE_PICKER_MODES.filter((option) =>
    offered.includes(option.id),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label="Pick by"
      className={className}
      data-testid="date-picker-modes"
      role="group"
    >
      {options.map((option) => (
        <Button
          key={option.id}
          aria-pressed={option.id === mode}
          className="font-normal aria-pressed:bg-muted aria-pressed:font-medium"
          onClick={() => {
            onModeChange(option.id);
          }}
          size="xs"
          variant="ghost"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
