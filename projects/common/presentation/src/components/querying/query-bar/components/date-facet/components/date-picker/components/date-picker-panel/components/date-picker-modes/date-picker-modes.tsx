import { Button } from "../../../../../../../../../../ui/button";
import { DATE_PICKER_MODES } from "../../date-picker-panel.constants";
import { useDatePeriods } from "../../hooks/use-date-periods/use-date-periods";

import type { DatePickerMode } from "../../../../date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The mode picked, the smallest offered, and the handler for another mode.
 */
export interface DatePickerModesProperties {
  className?: string;
  mode: DatePickerMode;
  onModeChange: (mode: DatePickerMode) => void;
  /**
   * The smallest mode shown; all when absent.
   */
  smallest?: DatePickerMode | undefined;
}

// 🧩 Component

/**
 * Renders the strip of modes, from Day to Year, that sets how a click picks days.
 */
export function DatePickerModes(
  properties: Readonly<DatePickerModesProperties>,
): ReactNode {
  const { className, mode, onModeChange, smallest } = properties;

  // 🪝 Hooks
  const { listOfferedModes } = useDatePeriods();

  // 🏗 Setup
  const offered = listOfferedModes(smallest);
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
