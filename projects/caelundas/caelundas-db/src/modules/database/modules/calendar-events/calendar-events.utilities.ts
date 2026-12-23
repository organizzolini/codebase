import moment from "moment-timezone";

import { COORDINATE_SCALE } from "./calendar-events.constants";

import type { CalendarInstant } from "./calendar-events.types";
import type { ValueTransformer } from "typeorm";

// 🌎 Public Functions

/**
 * Carries a `numeric` coordinate as the text Postgres sends, and writes a number fixed to {@link COORDINATE_SCALE} decimals so the key matches.
 */
export function createCoordinateTransformer(): ValueTransformer {
  return {
    from: (value?: null | string): null | string | undefined => value,
    to: (value?: null | number | string): null | string | undefined =>
      typeof value === "number" ? value.toFixed(COORDINATE_SCALE) : value,
  };
}

/**
 * Reads a generated `date` column as text. An open edge's day is `-infinity` or `infinity`, which sort outside every `YYYY-MM-DD`.
 */
export function createLocalDayTransformer(): ValueTransformer {
  return {
    from: (value?: null | number | string): null | string | undefined =>
      typeof value === "number"
        ? value === Infinity
          ? "infinity"
          : "-infinity"
        : value,
    to: (value?: null | string): null | string | undefined => value,
  };
}

/**
 * Carries a `timestamptz` column as a UTC `Moment`, and an open edge as the infinite number the driver reads.
 */
export function createMomentTransformer(): ValueTransformer {
  return {
    from: (value?: Date | null | number): CalendarInstant | null | undefined =>
      value === null || value === undefined
        ? value
        : typeof value === "number"
          ? value
          : moment.utc(value),
    to: (
      value?: CalendarInstant | Date | null,
    ): Date | null | number | undefined =>
      value === null || value === undefined
        ? value
        : typeof value === "number"
          ? value
          : moment.isMoment(value)
            ? value.toDate()
            : value,
  };
}

// 🔏 Private Functions
