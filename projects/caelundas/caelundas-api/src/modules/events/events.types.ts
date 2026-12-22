import type { DateRange } from "../filtering/filtering.types";

// 🏷️ Types

/** What the matched events span, before their page is read. */
export interface MatchedDescription {
  count: number;
  /** The first and last local day they touch; none when none matched. */
  days: DateRange | null;
  /** The zone of the first in the order of the sort. */
  timezone: string | undefined;
}

/** The events a read matches, as a SQL relation with its parameters. */
export interface MatchedEvents {
  /** Whether a date or a filter narrows it from every event. */
  narrowed: boolean;
  parameters: unknown[];
  sql: string;
}
