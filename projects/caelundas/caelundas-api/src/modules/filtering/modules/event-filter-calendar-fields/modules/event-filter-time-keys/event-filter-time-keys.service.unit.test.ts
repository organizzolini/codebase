import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterValuesService } from "../../../event-filter-values/event-filter-values.service";

import { EventFilterTimeKeysService } from "./event-filter-time-keys.service";

import type { EventFilterRule } from "../../../../filtering.types";

const service = new EventFilterTimeKeysService(new EventFilterValuesService());

/** A rule on a field, with negation off. */
function rule(
  field: string,
  operator: string,
  ...operands: string[]
): EventFilterRule {
  return { negated: false, operator, path: [field], values: operands };
}

describe(EventFilterTimeKeysService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventFilterTimeKeysService, {
      providers: [EventFilterValuesService],
    });

    expect(instance).toBeInstanceOf(EventFilterTimeKeysService);
  });

  it("parses valid date and scalar time keys and rejects malformed keys", () => {
    expect.hasAssertions();

    expect(service.parseTimeKey("year-2026")).toStrictEqual({
      edge: "start",
      period: "year",
      range: ["2026-01-01", "2026-12-31"],
    });
    expect(service.parseTimeKey("end-month-2026-02")).toStrictEqual({
      edge: "end",
      period: "month",
      range: ["2026-02-01", "2026-02-28"],
    });
    expect(service.parseTimeKey("week-2026-03-29")).toStrictEqual({
      edge: "start",
      period: "week",
      range: ["2026-03-29", "2026-04-04"],
    });
    expect(service.parseTimeKey("day-2026-03-31")).toStrictEqual({
      edge: "start",
      period: "day",
      range: ["2026-03-31", "2026-03-31"],
    });
    expect(service.parseTimeKey("hour-09")).toStrictEqual({
      edge: "start",
      period: "hour",
      value: 9,
    });
    expect(service.parseTimeKey("end-weekday-4")).toStrictEqual({
      edge: "end",
      period: "weekday",
      value: 4,
    });
    // An attribute, not a time key.
    expect(service.parseTimeKey("duration-hours")).toBeNull();
    expect(service.parseTimeKey("year_bad")).toBeNull();
    expect(service.parseTimeKey("day_bad")).toBeNull();
    expect(service.parseTimeKey("day-2026-02-30")).toBeNull();
    expect(service.parseTimeKey("month_bad")).toBeNull();
    expect(service.parseTimeKey("month-2026-13")).toBeNull();
    expect(service.parseTimeKey("week-2026-03-30")).toBeNull();
    expect(service.parseTimeKey("during_week-2026-03-29")).toBeNull();
    expect(service.parseTimeKey("end_month-2026-02")).toBeNull();
    expect(service.parseTimeKey("decade-1995")).toBeNull();
    expect(service.parseTimeKey("century-1950")).toBeNull();
    expect(service.parseTimeKey("decade-199")).toBeNull();
    expect(service.parseTimeKey("hour-25")).toBeNull();
    expect(service.parseTimeKey("hour-9")).toBeNull();
    expect(service.parseTimeKey("plain")).toBeNull();
  });

  it.each([
    ["decade-1990", "start", "decade", "1990-01-01", "1999-12-31"],
    ["end-decade-2000", "end", "decade", "2000-01-01", "2009-12-31"],
    ["century-1900", "start", "century", "1900-01-01", "1999-12-31"],
    ["end-century-2000", "end", "century", "2000-01-01", "2099-12-31"],
  ])("reads %s as the days it covers", (key, edge, period, first, last) => {
    expect.hasAssertions();

    expect(service.parseTimeKey(key)).toStrictEqual({
      edge,
      period,
      range: [first, last],
    });
  });

  it.each([
    ["month", true],
    ["end-century", true],
    ["decade", true],
    ["end_month", false],
    ["during_month", false],
    ["end-body", false],
    ["body", false],
  ])("tells whether %s is a time period: %s", (field, expected) => {
    expect.hasAssertions();

    expect(service.isTimePeriod(field)).toBe(expected);
  });

  it("extracts bounding date ranges from positive time-key rules", () => {
    expect.hasAssertions();

    expect(
      service.readTimeKeyDateRange(
        rule("month", "is_any_of", "month-2026-03", "day-2026-04-05"),
      ),
    ).toStrictEqual(["2026-03-01", "2026-04-05"]);
    expect(
      service.readTimeKeyDateRange(rule("decade", "is_any_of", "decade-1990")),
    ).toStrictEqual(["1990-01-01", "1999-12-31"]);
    expect(
      service.readTimeKeyDateRange(
        rule("month", "is_none_of", "month-2026-03"),
      ),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(rule("text", "is_any_of", "month-2026-03")),
    ).toBeNull();
    expect(service.readTimeKeyDateRange(rule("month", "is_any_of"))).toBeNull();
  });
});
