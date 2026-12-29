import type { DATE_PERIODS } from "./filtering.constants";
import type { QuerySqlBinder } from "@codebase/persistence";

// 🏷️ Types

/** A period that covers days. */
export type DatePeriod = (typeof DATE_PERIODS)[number];

/** The local days a date filter spans, first and last, as YYYY-MM-DD. */
export type DateRange = readonly [string, string];

/** A filter as SQL, with the values its placeholders name. */
export interface FilterSql {
  binder: QuerySqlBinder;
  /** Null when there is no filter. */
  condition: null | string;
}

/** A parsed time key and the value or date range it tests. */
export type ParsedTimeKey =
  | { edge: TimeEdge; period: "hour"; value: number }
  | { edge: TimeEdge; period: "weekday"; value: number }
  | { edge: TimeEdge; period: DatePeriod; range: DateRange };

/** The days that bound a read, and those of its date rule. */
export interface ReadDates {
  /** The date rule's days, else a top-level time key's. */
  dates: DateRange | null;
  /** The date rule's days alone, which the measured span reads. */
  spanDates: DateRange | null;
}

/** Which event edge a time key tests. */
export type TimeEdge = "end" | "start";
