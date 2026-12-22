import { Injectable } from "@nestjs/common";

import { DURATION_BUCKETS } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import {
  ALL_TAGS_FIELD,
  COVERED_PERIODS,
  DAY_PATTERN,
  DAYS_PER_WEEK,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  LEGACY_DURING_FIELD_PREFIX,
  LEGACY_END_FIELD_PREFIX,
  MILLISECONDS_PER_DAY,
} from "../../grouping.constants";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { EventRecord } from "../../../../events.types";
import type { CoveredPeriod } from "../../grouping.types";

/**
 * Lists the periods a range of local days covers, as time keys, and reads a
 * During key back into the days it stands for.
 */
@Injectable()
export class GroupingPeriodsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The time key of a local day's period, or empty for an open edge's day.
   */
  private dayKeyOf(period: string, day: string, prefix: string): string {
    if (!DAY_PATTERN.test(day)) {
      return "";
    }

    if (period === "weekday") {
      return `${prefix}weekday_${String(new Date(this.readDay(day)).getUTCDay())}`;
    }

    const covered = COVERED_PERIODS.find((candidate) => candidate === period);

    return covered === undefined
      ? ""
      : this.keyOf(covered, this.startOf(covered, day), prefix);
  }

  /**
   * The day a period's raw value begins on, as YYYY-MM-DD.
   */
  private dayOfValue(period: CoveredPeriod, value: string): string {
    const dashed = value.replaceAll("_", "-");

    if (period === "month") {
      return `${dashed}-01`;
    }

    if (period === "year") {
      return `${dashed}-01-01`;
    }

    return dashed;
  }

  /**
   * The duration bucket key of a length; an open span falls in none.
   */
  private durationKeyOf(minutes: null | number): string {
    const bucket =
      minutes === null
        ? undefined
        : DURATION_BUCKETS.find(
            (candidate) =>
              minutes >= candidate.minimum && minutes <= candidate.maximum,
          )?.value;

    return bucket === undefined ? "" : `duration_${bucket}`;
  }

  /**
   * The hour key of an hour of the day, or empty for an open edge.
   */
  private hourKeyOf(hour: null | number, prefix: string): string {
    return hour === null
      ? ""
      : `${prefix}hour_${String(hour).padStart(2, "0")}`;
  }

  /**
   * The time key a period beginning on a day is named by.
   */
  private keyOf(period: CoveredPeriod, start: string, prefix = ""): string {
    if (period === "month") {
      return `${prefix}month_${start.slice(0, 4)}_${start.slice(5, 7)}`;
    }

    if (period === "year") {
      return `${prefix}year_${start.slice(0, 4)}`;
    }

    return `${prefix}${period}_${start.replaceAll("-", "_")}`;
  }

  /**
   * The first day of the period after the one beginning on a day.
   */
  private nextStart(period: CoveredPeriod, start: string): string {
    if (period === "month") {
      return this.writeDay(
        Date.UTC(Number(start.slice(0, 4)), Number(start.slice(5, 7)), 1),
      );
    }

    if (period === "year") {
      return this.writeDay(Date.UTC(Number(start.slice(0, 4)) + 1, 0, 1));
    }

    const step = period === "week" ? DAYS_PER_WEEK : 1;

    return this.writeDay(this.readDay(start) + step * MILLISECONDS_PER_DAY);
  }

  /**
   * The period a field's During key stands for; tag-wide levels read it from the key.
   */
  private periodOfFieldKey(field: string, key: string): CoveredPeriod | null {
    return (
      this.periodOf(field) ??
      (field === "" || field === ALL_TAGS_FIELD ? this.periodOfKey(key) : null)
    );
  }

  /**
   * The covered period a `during_<period>_...` key names, or null.
   */
  private periodOfKey(key: string): CoveredPeriod | null {
    if (!key.startsWith(DURING_FIELD_PREFIX)) {
      return null;
    }

    const rest = key.slice(DURING_FIELD_PREFIX.length);
    const separator = rest.indexOf("_");

    if (separator === -1) {
      return null;
    }

    const name = rest.slice(0, separator);

    return COVERED_PERIODS.find((period) => period === name) ?? null;
  }

  /**
   * The UTC midnight a YYYY-MM-DD day begins at, or NaN for a malformed day.
   */
  private readDay(day: string): number {
    return Date.parse(`${day}T00:00:00Z`);
  }

  /**
   * The first day of the period a day falls in.
   */
  private startOf(period: CoveredPeriod, day: string): string {
    if (period === "month") {
      return `${day.slice(0, 7)}-01`;
    }

    if (period === "year") {
      return `${day.slice(0, 4)}-01-01`;
    }

    if (period === "week") {
      const instant = this.readDay(day);

      return this.writeDay(
        instant - new Date(instant).getUTCDay() * MILLISECONDS_PER_DAY,
      );
    }

    return day;
  }

  /**
   * The YYYY-MM-DD day a UTC midnight begins.
   */
  private writeDay(instant: number): string {
    return new Date(instant).toISOString().slice(0, 10);
  }

  // 🌎 Public Methods

  /**
   * The earliest and latest day any event starts or ends on, open edges left out, or null when there is none.
   */
  public boundDays(
    events: readonly Pick<EventRecord, "endLocalDay" | "startLocalDay">[],
  ): DateRange | null {
    const days = events
      .flatMap(({ endLocalDay, startLocalDay }) => [startLocalDay, endLocalDay])
      .filter((day) => DAY_PATTERN.test(day))
      .toSorted();
    const first = days.at(0);
    const last = days.at(-1);

    return first === undefined || last === undefined ? null : [first, last];
  }

  /**
   * The days two ranges share; its first day follows its last when they share none.
   */
  public intersect(range: DateRange, bounds: DateRange): DateRange {
    return [
      range[0].localeCompare(bounds[0]) > 0 ? range[0] : bounds[0],
      range[1].localeCompare(bounds[1]) < 0 ? range[1] : bounds[1],
    ];
  }

  /**
   * The time keys of every period the local days touch, earliest first; none for a range with an open edge.
   */
  public listKeys(
    period: CoveredPeriod,
    days: DateRange,
    prefix = "",
  ): string[] {
    const [first, last] = days;
    const keys: string[] = [];

    if (!DAY_PATTERN.test(first) || !DAY_PATTERN.test(last)) {
      return keys;
    }

    for (
      let start = this.startOf(period, first);
      first <= last && start <= last;
      start = this.nextStart(period, start)
    ) {
      keys.push(this.keyOf(period, start, prefix));
    }

    return keys;
  }

  /**
   * Normalizes legacy hyphenated end/during prefixes to underscore form.
   */
  public normalizeField(field: string): string {
    if (field.startsWith(LEGACY_END_FIELD_PREFIX)) {
      return `${END_FIELD_PREFIX}${field.slice(LEGACY_END_FIELD_PREFIX.length)}`;
    }

    if (field.startsWith(LEGACY_DURING_FIELD_PREFIX)) {
      return `${DURING_FIELD_PREFIX}${field.slice(LEGACY_DURING_FIELD_PREFIX.length)}`;
    }

    return field;
  }

  /**
   * The period a During field groups by, or null for any other field.
   */
  public periodOf(field: string): CoveredPeriod | null {
    const normalized = this.normalizeField(field);

    if (!normalized.startsWith(DURING_FIELD_PREFIX)) {
      return null;
    }

    const name = normalized.slice(DURING_FIELD_PREFIX.length);

    return COVERED_PERIODS.find((period) => period === name) ?? null;
  }

  /**
   * The first and last local day a During key stands for, or null for a
   * non-During field or malformed key.
   */
  public toDays(field: string, key: string): DateRange | null {
    const period = this.periodOfFieldKey(field, key);

    if (period === null) {
      return null;
    }

    const expectedPrefix = `${DURING_FIELD_PREFIX}${period}_`;

    if (!key.startsWith(expectedPrefix)) {
      return null;
    }

    const day = this.dayOfValue(period, key.slice(expectedPrefix.length));
    const instant = this.readDay(day);

    if (!Number.isFinite(instant) || this.writeDay(instant) !== day) {
      return null;
    }

    const start = this.startOf(period, day);

    if (this.keyOf(period, start, DURING_FIELD_PREFIX) !== key) {
      return null;
    }

    return [
      start,
      this.writeDay(
        this.readDay(this.nextStart(period, start)) - MILLISECONDS_PER_DAY,
      ),
    ];
  }

  /**
   * The one time key of a start or end field on an event, or empty when it has none.
   */
  public toTimeKey(field: string, event: EventRecord): string {
    const ended = field.startsWith(END_FIELD_PREFIX);
    const prefix = ended ? END_FIELD_PREFIX : "";
    const period = field.slice(prefix.length);

    if (period === "duration") {
      return this.durationKeyOf(event.durationMinutes);
    }

    if (period === "hour") {
      const hour = ended ? event.endLocalHour : event.startLocalHour;

      return this.hourKeyOf(hour, prefix);
    }

    const day = ended ? event.endLocalDay : event.startLocalDay;

    return this.dayKeyOf(period, day, prefix);
  }
}
