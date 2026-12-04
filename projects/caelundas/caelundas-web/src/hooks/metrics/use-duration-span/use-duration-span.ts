import { useMemo } from "react";

import { COUNT_FORMAT } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";
import {
  DAY_MINUTES,
  DEFAULT_MAX_UNITS,
  SPAN_SEPARATORS,
  SPAN_UNITS,
  ZERO_SPAN,
} from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.constants";

import type { DurationSpanOptions } from "../../../components/calendar-display/calendar-metrics/components/calendar-metrics-span/calendar-metrics-span.types";
import type { UseDurationSpanResult } from "./use-duration-span.types";

// 🧩 Hook

/**
 * Writes a duration in minutes as its units, largest first.
 */
export function useDurationSpan(): UseDurationSpanResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A duration in minutes as its units, largest first, to the minute: `8 years, 11 months`; under a day, `3 h 20 min`.
     */
    const formatDurationSpan = (
      minutes: number,
      options: Readonly<DurationSpanOptions> = {},
    ): string => {
      const total = Math.round(Math.abs(minutes));
      const compact = options.compact === true;
      const abbreviated = compact || total < DAY_MINUTES;
      const limit = options.maxUnits ?? DEFAULT_MAX_UNITS[`${compact}`];
      const parts: string[] = [];
      let rest = total;

      for (const unit of SPAN_UNITS) {
        const count = Math.floor(rest / unit.minutes);

        if (count > 0) {
          const label = unit.labels[`${abbreviated}`][`${count === 1}`];

          parts.push(`${COUNT_FORMAT.format(count)} ${label}`);
          rest -= count * unit.minutes;
        }
      }

      return (
        parts.slice(0, limit).join(SPAN_SEPARATORS[`${abbreviated}`]) ||
        ZERO_SPAN
      );
    };

    return { formatDurationSpan };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
