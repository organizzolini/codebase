import { Button } from "../../../../../../../../../../ui/button";
import { useDatePeriods } from "../../hooks/use-date-periods/use-date-periods";

import { TODAY_LABELS } from "./date-picker-footer.constants";

import type {
  DatePickerMode,
  DateRangeValue,
} from "../../../../date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The range shown, a hint, and the Today handler.
 */
export interface DatePickerFooterProperties {
  className?: string;
  /**
   * Muted text on what shows of a longer span.
   */
  hint?: string | undefined;
  /**
   * The mode shown, whose current period the button names.
   */
  mode: DatePickerMode;
  onToday: () => void;
  range: DateRangeValue;
}

// 🧩 Component

/**
 * Renders the range as text with its day count, a hint, and a button to the current period.
 */
export function DatePickerFooter(
  properties: Readonly<DatePickerFooterProperties>,
): ReactNode {
  const { className, hint, mode, onToday, range } = properties;

  // 🪝 Hooks
  const { countRangeDays, formatRange } = useDatePeriods();

  // 🏗 Setup
  const days = countRangeDays(range);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="date-picker-footer"
    >
      <p
        aria-live="polite"
        className="text-sm"
      >
        {formatRange(range)}
        <span className="ml-2 text-muted-foreground">
          {days === 1 ? "1 day" : `${days} days`}
        </span>
      </p>
      {hint === undefined ? null : (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      <Button
        onClick={onToday}
        size="sm"
        variant="ghost"
      >
        {TODAY_LABELS[mode]}
      </Button>
    </div>
  );
}
