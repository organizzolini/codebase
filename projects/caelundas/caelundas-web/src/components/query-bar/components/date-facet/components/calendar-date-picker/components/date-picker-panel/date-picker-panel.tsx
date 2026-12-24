import { useState } from "react";

import { Calendar } from "@codebase/presentation";

import { useCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import { DatePickerFooter } from "./components/date-picker-footer/date-picker-footer";
import { DatePickerModes } from "./components/date-picker-modes/date-picker-modes";
import { DatePickerPeriods } from "./components/date-picker-periods/date-picker-periods";
import { DatePickerWeeks } from "./components/date-picker-weeks/date-picker-weeks";
import { useCalendarDatePicker } from "./hooks/use-calendar-date-picker/use-calendar-date-picker";
import { LAYOUT_UNITS } from "./hooks/use-calendar-date-picker/use-calendar-date-picker.constants";

import type { LayoutName } from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  DatePickerMode,
  DateRangeValue,
} from "../../calendar-date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The range, zone, layout and handlers.
 */
export interface DatePickerPanelProperties {
  className?: string;
  /**
   * The layout limiting what is offered; none when absent.
   */
  layout?: LayoutName | undefined;
  onApply: (range: DateRangeValue) => void;
  onClose: () => void;
  range: DateRangeValue;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
 */
export function DatePickerPanel(
  properties: Readonly<DatePickerPanelProperties>,
): ReactNode {
  const {
    className,
    layout = "table",
    onApply,
    onClose,
    range,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const picker = useCalendarDatePicker();
  const [pickedMode, setPickedMode] = useState<DatePickerMode>(() =>
    picker.getRangeMode(range),
  );
  const [pending, setPending] = useState<string | undefined>();
  const [month, setMonth] = useState(() => picker.toLocalDate(range.from));
  const [today] = useState(() => formatCalendarDate(new Date(), timeZone));

  // 🏗 Setup
  const mode = picker.resolveMode(pickedMode, layout);

  // 💪 Handlers
  const handleCommit = (next: DateRangeValue): void => {
    setPending(undefined);
    onApply(next);
    onClose();
  };
  const handleDayClick = (date: Date): void => {
    const day = picker.toLocalDay(date);

    // A calendar draws one period, so a day names it and no range follows.
    if (LAYOUT_UNITS[layout] !== undefined) {
      handleCommit({ from: day, to: day });
    } else if (pending === undefined) {
      setPending(day);
      onApply({ from: day, to: day });
    } else {
      handleCommit(
        day < pending ? { from: day, to: pending } : { from: pending, to: day },
      );
    }
  };
  const handleModeChange = (next: DatePickerMode): void => {
    setPickedMode(next);
    setPending(undefined);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="date-picker-panel"
    >
      <div className="flex w-full max-w-full min-w-0 flex-col items-center gap-2 p-2 md:w-[30rem]">
        <DatePickerModes
          className="flex flex-wrap justify-center gap-1"
          layout={layout}
          mode={mode}
          onModeChange={handleModeChange}
        />
        {mode === "day" ? (
          <Calendar
            mode="range"
            month={month}
            numberOfMonths={2}
            onDayClick={handleDayClick}
            onMonthChange={setMonth}
            selected={{
              from: picker.toLocalDate(range.from),
              to: picker.toLocalDate(range.to),
            }}
            showOutsideDays={false}
          />
        ) : mode === "week" ? (
          <DatePickerWeeks
            className="w-72 p-2"
            onSelect={handleCommit}
            range={range}
            today={today}
          />
        ) : (
          <DatePickerPeriods
            key={mode}
            className="w-72 p-2"
            mode={mode}
            onSelect={handleCommit}
            range={range}
          />
        )}
      </div>
      <DatePickerFooter
        className="flex flex-wrap items-center justify-between gap-2 border-t p-2"
        hint={picker.getLayoutHint(layout, mode)}
        onToday={() => {
          handleCommit(picker.getPeriod(mode, today));
        }}
        range={range}
      />
    </div>
  );
}
