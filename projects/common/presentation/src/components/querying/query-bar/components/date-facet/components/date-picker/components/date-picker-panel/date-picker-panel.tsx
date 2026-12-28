import { useState } from "react";

import { Calendar } from "../../../../../../../../ui/calendar";
import { toRelativeRange } from "../../date-picker.utilities";

import { DatePickerFooter } from "./components/date-picker-footer/date-picker-footer";
import { DatePickerModes } from "./components/date-picker-modes/date-picker-modes";
import { DatePickerPeriods } from "./components/date-picker-periods/date-picker-periods";
import { DatePickerWeeks } from "./components/date-picker-weeks/date-picker-weeks";
import { MODE_PERIODS } from "./date-picker-panel.constants";
import { useDatePeriods } from "./hooks/use-date-periods/use-date-periods";

import type { DatePickerMode, DateRangeValue } from "../../date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The range, zone, smallest period and handlers.
 */
export interface DatePickerPanelProperties {
  className?: string;
  onApply: (range: DateRangeValue) => void;
  onClose: () => void;
  range: DateRangeValue;
  /**
   * The smallest period offered; every mode when absent.
   */
  smallest?: DatePickerMode | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders mode pills over the calendar, week pills or grid of its mode; every pick applies at once.
 */
export function DatePickerPanel(
  properties: Readonly<DatePickerPanelProperties>,
): ReactNode {
  const { className, onApply, onClose, range, smallest, timeZone } = properties;

  // 🪝 Hooks
  const {
    getPeriod,
    getRangeMode,
    getSmallestHint,
    getToday,
    resolveMode,
    toLocalDate,
    toLocalDay,
  } = useDatePeriods();
  // Read outside an initializer, which would deepen this call stack.
  const rangeMode = getRangeMode(range);
  const [pickedMode, setPickedMode] = useState<DatePickerMode>(rangeMode);
  const [pending, setPending] = useState<string | undefined>();
  const [month, setMonth] = useState(() => toLocalDate(range.from));
  const [today] = useState(() => getToday(timeZone));

  // 🏗 Setup
  const mode = resolveMode(pickedMode, smallest);

  // 💪 Handlers
  const handleCommit = (next: DateRangeValue): void => {
    setPending(undefined);
    onApply(next);
    onClose();
  };
  const handleDayClick = (date: Date): void => {
    const day = toLocalDay(date);

    // With a smallest period, a day names it and no range follows.
    if (smallest !== undefined) {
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
  // A week, month or year is this one by the reader's day, and keeps its word.
  const handleToday = (): void => {
    const word = MODE_PERIODS[mode];

    handleCommit(
      word === undefined
        ? getPeriod(mode, today)
        : { ...toRelativeRange(word, new Date()), word },
    );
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
          mode={mode}
          onModeChange={handleModeChange}
          smallest={smallest}
        />
        {mode === "day" ? (
          <Calendar
            mode="range"
            month={month}
            numberOfMonths={2}
            onDayClick={handleDayClick}
            onMonthChange={setMonth}
            selected={{
              from: toLocalDate(range.from),
              to: toLocalDate(range.to),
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
        hint={getSmallestHint(smallest, mode)}
        mode={mode}
        onToday={handleToday}
        range={range}
      />
    </div>
  );
}
