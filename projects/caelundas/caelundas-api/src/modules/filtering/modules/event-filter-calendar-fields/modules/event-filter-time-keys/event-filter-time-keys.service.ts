import { Injectable } from "@nestjs/common";

import { DISCRETE_OPERATORS } from "../../../../event-filter-rule.entities";
import { EventFilterValuesService } from "../../../event-filter-values/event-filter-values.service";
import {
  ATTRIBUTE_FIELD_PREFIX,
  DATE_PERIODS,
  END_TIME_PREFIX,
  HOURS,
  TIME_DAYS_PER_WEEK,
  TIME_MILLISECONDS_PER_DAY,
  TIME_PERIOD_IDS,
  YEARS_PER_PERIOD,
} from "../../event-filter-calendar-fields.constants";

import type {
  DatePeriod,
  DateRange,
  EventFilterRule,
  ParsedTimeKey,
  TimeEdge,
} from "../../../../filtering.types";

/**
 * Parses time-period attribute keys and reads their bounding date ranges.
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

  /** Reads a date period's value into its first and last local day. */
  private parsePeriodRange(period: DatePeriod, raw: string): DateRange | null {
    if (period === "year") {
      return this.parseYearsRange(raw, 1);
    }

    if (period === "decade" || period === "century") {
      return this.parseYearsRange(raw, YEARS_PER_PERIOD[period]);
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

  /** Parses a non-date time key (`hour` or `weekday`), or null. */
  private parseScalarTimeKey(
    edge: TimeEdge,
    period: string,
    raw: string,
  ): null | ParsedTimeKey {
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

  /** Reads a `year`, `decade` or `century` value, its first year. */
  private parseYearsRange(raw: string, years: number): DateRange | null {
    return /^\d{4}$/u.test(raw) &&
      this.readValidDay(`${raw}_01_01`) !== null &&
      Number(raw) % years === 0
      ? [
          `${raw}-01-01`,
          `${String(Number(raw) + years - 1).padStart(4, "0")}-12-31`,
        ]
      : null;
  }

  /** The hull of every value's date span for an any-of rule, or null if any value has none. */
  private readAnyOfDateRange(texts: readonly string[]): DateRange | null {
    const firsts: string[] = [];
    const lasts: string[] = [];

    for (const value of texts) {
      const parsed = this.parseTimeKey(value);

      if (parsed === null || !("range" in parsed)) {
        return null;
      }

      firsts.push(parsed.range[0]);
      lasts.push(parsed.range[1]);
    }

    const first = firsts.toSorted()[0];
    const last = lasts.toSorted().at(-1);

    return first === undefined || last === undefined ? null : [first, last];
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
    const edge = key.startsWith(END_TIME_PREFIX) ? "end" : "start";
    const rest = edge === "end" ? key.slice(END_TIME_PREFIX.length) : key;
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

  /** Whether a field id names a known time period. */
  public isTimePeriod(field: string): boolean {
    return this.timePeriodIds.has(field);
  }

  /** Parses a time key (`<period>_<value>` or `end_<period>_<value>`), or null. */
  public parseTimeKey(key: string): null | ParsedTimeKey {
    const parts = this.splitTimeKey(key);

    if (parts === null) {
      return null;
    }

    const { edge, period, raw } = parts;

    const dated = DATE_PERIODS.find((candidate) => candidate === period);

    if (dated !== undefined) {
      const range = this.parsePeriodRange(dated, raw);

      return range === null ? null : { edge, period: dated, range };
    }

    return this.parseScalarTimeKey(edge, period, raw);
  }

  /** The bounding local days of a positive time-key rule, or null when it does not bound dates. */
  public readTimeKeyDateRange(rule: EventFilterRule): DateRange | null {
    const fieldId = rule.path.join(".");
    const isTimePath =
      fieldId === "" ||
      fieldId.startsWith(ATTRIBUTE_FIELD_PREFIX) ||
      this.isTimePeriod(fieldId);
    const texts =
      rule.negated || !isTimePath
        ? []
        : this.eventFilterValuesService.readTexts(rule.values);

    if (texts.length === 0) {
      return null;
    }

    return rule.operator === DISCRETE_OPERATORS.IS_ANY_OF
      ? this.readAnyOfDateRange(texts)
      : null;
  }
}
