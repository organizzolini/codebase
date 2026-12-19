import { Injectable } from "@nestjs/common";

import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import {
  CALENDAR_FIELD_IDS,
  CALENDAR_OPERATORS,
  DURATION_BUCKETS,
  DURING_TIME_PREFIX,
  END_TIME_PREFIX,
  HOURS,
  LEGACY_DURING_TIME_PREFIX,
  LEGACY_END_TIME_PREFIX,
  TAG_FIELD_PREFIX,
  TAG_OPERATOR_NAMES,
  TAG_OPERATORS,
  TIME_DAYS_PER_WEEK,
  TIME_MILLISECONDS_PER_DAY,
  TIME_PERIOD_IDS,
  WEEKDAYS,
} from "./event-filter-calendar-fields.constants";

import type {
  DateRange,
  EventFilterRule,
  EventPredicate,
  ParsedTimeKey,
  TimeEdge,
} from "../../filtering.types";

/**
 * Turns a rule on a field an event's own columns give, or on time-period
 * tag keys, into a test of an event.
 */
@Injectable()
export class EventFilterCalendarFieldsService {
  // 🏗 Dependency Injection

  constructor(private readonly valuesService: EventFilterValuesService) {}

  // 🔐 Private Fields

  private readonly timePeriodIds = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Keeps a test, or its opposite for the operators that negate it. */
  private choose(
    operator: string,
    names: Readonly<{ negative: string; positive: string }>,
    test: EventPredicate,
  ): EventPredicate | null {
    if (operator === names.positive) {
      return test;
    }

    return operator === names.negative ? (event) => !test(event) : null;
  }

  /** A range of local days the event overlaps, as a test of an event. */
  private compileDateRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const range = this.valuesService.readDateRange(values);
    return range === null
      ? null
      : this.choose(
          operator,
          {
            negative: CALENDAR_OPERATORS.notBetween,
            positive: CALENDAR_OPERATORS.between,
          },
          (event) =>
            event.endLocalDay >= range[0] && event.startLocalDay <= range[1],
        );
  }

  /** The picked duration buckets, as a test of an event's whole minutes. */
  private compileDurationRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const bucketValues = this.valuesService.readTexts(values);
    const picked = DURATION_BUCKETS.filter((bucket) =>
      bucketValues.includes(bucket.value),
    );
    return picked.length === 0
      ? null
      : this.choose(
          operator,
          {
            negative: CALENDAR_OPERATORS.isNoneOf,
            positive: CALENDAR_OPERATORS.isAnyOf,
          },
          (event) =>
            picked.some(
              (bucket) =>
                event.durationMinutes >= bucket.minimum &&
                event.durationMinutes <= bucket.maximum,
            ),
        );
  }

  /** A range of hours the event starts in, as a test of an event. */
  private compileHourRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const range = this.valuesService.readIntegerRange(values, HOURS);
    return range === null
      ? null
      : this.choose(
          operator,
          {
            negative: CALENDAR_OPERATORS.notBetween,
            positive: CALENDAR_OPERATORS.between,
          },
          (event) =>
            event.startLocalHour >= range[0] &&
            event.startLocalHour <= range[1],
        );
  }

  /** A date-period time key's range as a test on its event edge. */
  private compileRangeKey(edge: TimeEdge, range: DateRange): EventPredicate {
    const [first, last] = range;
    if (edge === "end") {
      return (event) => event.endLocalDay >= first && event.endLocalDay <= last;
    }
    return edge === "during"
      ? (event) => event.endLocalDay >= first && event.startLocalDay <= last
      : (event) => event.startLocalDay >= first && event.startLocalDay <= last;
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileTextRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const [text] = values;
    if (values.length !== 1 || text === undefined || text.trim() === "") {
      return null;
    }
    const needle = text.toLowerCase();
    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.notContains,
        positive: CALENDAR_OPERATORS.contains,
      },
      (event) =>
        event.name.toLowerCase().includes(needle) ||
        event.note.toLowerCase().includes(needle),
    );
  }

  /** A tag-operator rule on a time period whose values are valid time keys. */
  private compileTimeRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const texts = this.valuesService.readTexts(values);
    if (texts.length === 0 || !TAG_OPERATOR_NAMES.includes(operator)) {
      return null;
    }
    const tests: EventPredicate[] = [];
    let hasValid = false;
    for (const key of texts) {
      const test = this.compileTimeKey(key);
      hasValid ||= test !== null;
      tests.push(test ?? (() => false));
    }
    if (!hasValid) {
      return null;
    }
    if (operator === TAG_OPERATORS.hasAllOf) {
      return (event) => tests.every((test) => test(event));
    }
    return operator === TAG_OPERATORS.isAnyOf ||
      operator === TAG_OPERATORS.hasAnyOf
      ? (event) => tests.some((test) => test(event))
      : (event) => !tests.some((test) => test(event));
  }

  /** The picked weekdays, from Sunday as 0, as a test of an event's start day. */
  private compileWeekdayRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const weekdays = this.valuesService.readIntegers(values, WEEKDAYS);
    return weekdays.length === 0
      ? null
      : this.choose(
          operator,
          {
            negative: CALENDAR_OPERATORS.isNoneOf,
            positive: CALENDAR_OPERATORS.isAnyOf,
          },
          (event) => weekdays.includes(this.readWeekday(event.startLocalDay)),
        );
  }

  /** Normalizes legacy hyphenated end/during prefixes to underscore form. */
  private normalizeTimeField(field: string): string {
    if (field.startsWith(LEGACY_END_TIME_PREFIX)) {
      return `${END_TIME_PREFIX}${field.slice(LEGACY_END_TIME_PREFIX.length)}`;
    }
    return field.startsWith(LEGACY_DURING_TIME_PREFIX)
      ? `${DURING_TIME_PREFIX}${field.slice(LEGACY_DURING_TIME_PREFIX.length)}`
      : field;
  }

  /** Reads a `year`, `month`, `week`, or `day` value into its first and last local day. */
  private parsePeriodRange(
    period: "day" | "month" | "week" | "year",
    raw: string,
  ): DateRange | null {
    if (period === "year") {
      return /^\d{4}$/u.test(raw) && this.readValidDay(`${raw}_01_01`) !== null
        ? [`${raw}-01-01`, `${raw}-12-31`]
        : null;
    }

    if (period === "month") {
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

    const start = this.readValidDay(raw);

    if (start === null) {
      return null;
    }

    if (period === "day") {
      return [start, start];
    }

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

  /** Parses a non-date time key (`duration`, `hour`, or `weekday`), or null. */
  private parseScalarTimeKey(
    edge: TimeEdge,
    period: string,
    raw: string,
  ): null | ParsedTimeKey {
    if (period === "duration") {
      return edge === "start" &&
        DURATION_BUCKETS.some(({ value }) => value === raw)
        ? { bucket: raw, edge: "start", period: "duration" }
        : null;
    }

    if (edge === "during") {
      return null;
    }

    if (period === "hour") {
      const value = /^\d{2}$/u.test(raw) ? Number(raw) : Number.NaN;

      return value >= HOURS.minimum && value <= HOURS.maximum
        ? { edge, period: "hour", value }
        : null;
    }

    return period === "weekday" && /^[0-6]$/u.test(raw)
      ? { edge, period: "weekday", value: Number(raw) }
      : null;
  }

  /** The hull of every value's date span for an any-of rule, or null if any value has none. */
  private readAnyOfDateRange(
    texts: readonly string[],
    duringOnly: boolean,
  ): DateRange | null {
    let first: string | undefined;
    let last: string | undefined;

    for (const value of texts) {
      const parsed = this.parseTimeKey(value);

      if (
        parsed === null ||
        !("range" in parsed) ||
        (duringOnly && parsed.edge !== "during")
      ) {
        return null;
      }

      first =
        first === undefined || parsed.range[0] < first
          ? parsed.range[0]
          : first;
      last =
        last === undefined || parsed.range[1] > last ? parsed.range[1] : last;
    }

    return first === undefined || last === undefined ? null : [first, last];
  }

  /** Validates a `YYYY_MM_DD` string as a real calendar day in `YYYY-MM-DD` form. */
  private readValidDay(raw: string): null | string {
    if (!/^\d{4}_\d{2}_\d{2}$/u.test(raw)) {
      return null;
    }

    const day = raw.replaceAll("_", "-");
    const instant = Date.parse(`${day}T00:00:00Z`);

    return Number.isFinite(instant) &&
      new Date(instant).toISOString().slice(0, 10) === day
      ? day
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

  /** A rule on a derived field as a test of an event, or none when the rule is unfinished. */
  public compileCalendarRule(rule: EventFilterRule): EventPredicate | null {
    const { operator, values } = rule;
    const fieldId = rule.path.join(".");

    if (this.timePeriodIds.has(this.normalizeTimeField(fieldId))) {
      const compiled = this.compileTimeRule(operator, values);

      if (compiled !== null) {
        return compiled;
      }
    }

    const compilers: Partial<
      Record<
        string,
        (op: string, list: readonly string[]) => EventPredicate | null
      >
    > = {
      [CALENDAR_FIELD_IDS.date]: (op, list) => this.compileDateRule(op, list),
      [CALENDAR_FIELD_IDS.duration]: (op, list) =>
        this.compileDurationRule(op, list),
      [CALENDAR_FIELD_IDS.hour]: (op, list) => this.compileHourRule(op, list),
      [CALENDAR_FIELD_IDS.text]: (op, list) => this.compileTextRule(op, list),
      [CALENDAR_FIELD_IDS.weekday]: (op, list) =>
        this.compileWeekdayRule(op, list),
    };

    return compilers[fieldId]?.(operator, values) ?? null;
  }

  /** Turns one time key or bare time period id into a test of an event, or null. */
  public compileTimeKey(key: string): EventPredicate | null {
    if (this.timePeriodIds.has(this.normalizeTimeField(key))) {
      return () => true;
    }

    const parsed = this.parseTimeKey(key);

    if (parsed === null) {
      return null;
    }

    if (parsed.period === "duration") {
      const bucket = DURATION_BUCKETS.find(
        ({ value }) => value === parsed.bucket,
      );

      return bucket === undefined
        ? null
        : (event) =>
            event.durationMinutes >= bucket.minimum &&
            event.durationMinutes <= bucket.maximum;
    }

    if (parsed.period === "hour") {
      return parsed.edge === "end"
        ? (event) => event.endLocalHour === parsed.value
        : (event) => event.startLocalHour === parsed.value;
    }

    if (parsed.period === "weekday") {
      return parsed.edge === "end"
        ? (event) => this.readWeekday(event.endLocalDay) === parsed.value
        : (event) => this.readWeekday(event.startLocalDay) === parsed.value;
    }

    return this.compileRangeKey(parsed.edge, parsed.range);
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
      this.timePeriodIds.has(this.normalizeTimeField(fieldId));
    const texts =
      rule.negated || !isTimePath
        ? []
        : this.valuesService.readTexts(rule.values);

    if (texts.length === 0) {
      return null;
    }

    if (rule.operator === TAG_OPERATORS.hasAllOf) {
      for (const value of texts) {
        const parsed = this.parseTimeKey(value);

        if (
          parsed !== null &&
          "range" in parsed &&
          (!duringOnly || parsed.edge === "during")
        ) {
          return parsed.range;
        }
      }

      return null;
    }

    return rule.operator === TAG_OPERATORS.hasAnyOf ||
      rule.operator === TAG_OPERATORS.isAnyOf
      ? this.readAnyOfDateRange(texts, duringOnly)
      : null;
  }
}
