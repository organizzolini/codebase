import { Injectable } from "@nestjs/common";

import { DISCRETE_OPERATORS } from "../../../../event-filter-rule.entities";
import { EventFilterValuesService } from "../../../event-filter-values/event-filter-values.service";
import {
  DURATION_BUCKETS,
  DURING_TIME_PREFIX,
  END_TIME_PREFIX,
  HOURS,
  LEGACY_DURING_TIME_PREFIX,
  LEGACY_END_TIME_PREFIX,
  TAG_FIELD_PREFIX,
  TIME_DAYS_PER_WEEK,
  TIME_MILLISECONDS_PER_DAY,
  TIME_PERIOD_IDS,
} from "../../event-filter-calendar-fields.constants";

import type {
  DateRange,
  EventFilterRule,
  ParsedTimeKey,
  TimeEdge,
} from "../../../../filtering.types";

/**
 * Parses time-period tag keys and reads their bounding date ranges.
 */
@Injectable()
export class EventFilterTimeKeysService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  private readonly timePeriodIds = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Normalizes legacy hyphenated end/during prefixes to underscore form. */
  private normalizeTimeField(field: string): string {
    if (field.startsWith(LEGACY_END_TIME_PREFIX)) {
      return `${END_TIME_PREFIX}${field.slice(LEGACY_END_TIME_PREFIX.length)}`;
    }

    return field.startsWith(LEGACY_DURING_TIME_PREFIX)
      ? `${DURING_TIME_PREFIX}${field.slice(LEGACY_DURING_TIME_PREFIX.length)}`
      : field;
  }

  /** Parses a `duration` key, which only bounds the start edge. */
  private parseDurationKey(edge: TimeEdge, raw: string): null | ParsedTimeKey {
    return edge === "start" &&
      DURATION_BUCKETS.some(({ value }) => value === raw)
      ? { bucket: raw, edge: "start", period: "duration" }
      : null;
  }

  /** Parses a two-digit `hour` key on the start or end edge. */
  private parseHourKey(
    edge: "end" | "start",
    raw: string,
  ): null | ParsedTimeKey {
    const value = /^\d{2}$/u.test(raw) ? Number(raw) : Number.NaN;

    return value >= HOURS.minimum && value <= HOURS.maximum
      ? { edge, period: "hour", value }
      : null;
  }

  /** Reads a `YYYY_MM` value into the month's first and last day. */
  private parseMonthRange(raw: string): DateRange | null {
    const first = /^\d{4}_\d{2}$/u.test(raw)
      ? this.readValidDay(`${raw}_01`)
      : null;

    return first === null
      ? null
      : [
          first,
          new Date(
            Date.UTC(Number(raw.slice(0, 4)), Number(raw.slice(5, 7)), 0),
          )
            .toISOString()
            .slice(0, 10),
        ];
  }

  /** Reads a `year`, `month`, `week`, or `day` value into its first and last local day. */
  private parsePeriodRange(
    period: "day" | "month" | "week" | "year",
    raw: string,
  ): DateRange | null {
    if (period === "year") {
      return this.parseYearRange(raw);
    }

    if (period === "month") {
      return this.parseMonthRange(raw);
    }

    const start = this.readValidDay(raw);

    if (start === null) {
      return null;
    }

    return period === "day" ? [start, start] : this.parseWeekRange(start);
  }

  /** Parses a non-date time key (`duration`, `hour`, or `weekday`), or null. */
  private parseScalarTimeKey(
    edge: TimeEdge,
    period: string,
    raw: string,
  ): null | ParsedTimeKey {
    if (period === "duration") {
      return this.parseDurationKey(edge, raw);
    }

    if (edge === "during") {
      return null;
    }

    if (period === "hour") {
      return this.parseHourKey(edge, raw);
    }

    return period === "weekday" && /^[0-6]$/u.test(raw)
      ? { edge, period: "weekday", value: Number(raw) }
      : null;
  }

  /** The seven days from a Sunday, or null for any other weekday. */
  private parseWeekRange(start: string): DateRange | null {
    return this.readWeekday(start) === 0
      ? [
          start,
          new Date(
            Date.parse(`${start}T00:00:00Z`) +
              (TIME_DAYS_PER_WEEK - 1) * TIME_MILLISECONDS_PER_DAY,
          )
            .toISOString()
            .slice(0, 10),
        ]
      : null;
  }

  /** Reads a `YYYY` value into the year's first and last day. */
  private parseYearRange(raw: string): DateRange | null {
    return /^\d{4}$/u.test(raw) && this.readValidDay(`${raw}_01_01`) !== null
      ? [`${raw}-01-01`, `${raw}-12-31`]
      : null;
  }

  /** The hull of every value's date span for an any-of rule, or null if any value has none. */
  private readAnyOfDateRange(
    texts: readonly string[],
    duringOnly: boolean,
  ): DateRange | null {
    const firsts: string[] = [];
    const lasts: string[] = [];

    for (const value of texts) {
      const range = this.readBoundedRange(value, duringOnly);

      if (range === null) {
        return null;
      }

      firsts.push(range[0]);
      lasts.push(range[1]);
    }

    const first = firsts.toSorted()[0];
    const last = lasts.toSorted().at(-1);

    return first === undefined || last === undefined ? null : [first, last];
  }

  /** The date range of one time key, or null if it has none that counts. */
  private readBoundedRange(
    value: string,
    duringOnly: boolean,
  ): DateRange | null {
    const parsed = this.parseTimeKey(value);

    return parsed === null ||
      !("range" in parsed) ||
      (duringOnly && parsed.edge !== "during")
      ? null
      : parsed.range;
  }

  /** Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form. */
  private readValidDay(raw: string): null | string {
    return /^\d{4}_\d{2}_\d{2}$/u.test(raw)
      ? this.eventFilterValuesService.readDay(raw.replaceAll("_", "-"))
      : null;
  }

  /** The weekday of a YYYY-MM-DD day, Sunday being 0. */
  private readWeekday(day: string): number {
    return new Date(`${day}T00:00:00Z`).getUTCDay();
  }

  /** Splits a time key into its edge prefix, period name, and raw value. */
  private splitTimeKey(
    key: string,
  ): null | { edge: TimeEdge; period: string; raw: string } {
    let edge: TimeEdge = "start";
    let rest = key;

    if (key.startsWith(DURING_TIME_PREFIX)) {
      edge = "during";
      rest = key.slice(DURING_TIME_PREFIX.length);
    } else if (key.startsWith(END_TIME_PREFIX)) {
      edge = "end";
      rest = key.slice(END_TIME_PREFIX.length);
    }

    const separator = rest.indexOf("_");

    return separator === -1
      ? null
      : {
          edge,
          period: rest.slice(0, separator),
          raw: rest.slice(separator + 1),
        };
  }

  // 🌎 Public Methods

  /** Whether a field id names a known time period (including legacy hyphenated forms). */
  public isTimePeriod(field: string): boolean {
    return this.timePeriodIds.has(this.normalizeTimeField(field));
  }

  /** Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null. */
  public parseTimeKey(key: string): null | ParsedTimeKey {
    const parts = this.splitTimeKey(key);

    if (parts === null) {
      return null;
    }

    const { edge, period, raw } = parts;

    if (
      period === "day" ||
      period === "month" ||
      period === "week" ||
      period === "year"
    ) {
      const range = this.parsePeriodRange(period, raw);

      return range === null ? null : { edge, period, range };
    }

    return this.parseScalarTimeKey(edge, period, raw);
  }

  /** The bounding local days of a positive time-key rule, or null when it does not bound dates. */
  public readTimeKeyDateRange(
    rule: EventFilterRule,
    duringOnly = false,
  ): DateRange | null {
    const fieldId = rule.path.join(".");
    const isTimePath =
      fieldId === "" ||
      fieldId.startsWith(TAG_FIELD_PREFIX) ||
      this.isTimePeriod(fieldId);
    const texts =
      rule.negated || !isTimePath
        ? []
        : this.eventFilterValuesService.readTexts(rule.values);

    if (texts.length === 0) {
      return null;
    }

    return rule.operator === DISCRETE_OPERATORS.IS_ANY_OF
      ? this.readAnyOfDateRange(texts, duringOnly)
      : null;
  }
}
