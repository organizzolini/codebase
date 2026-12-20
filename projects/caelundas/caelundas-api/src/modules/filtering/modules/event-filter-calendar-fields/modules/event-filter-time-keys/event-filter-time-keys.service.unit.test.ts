import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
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

    expect(service.parseTimeKey("year_2026")).toStrictEqual({
      edge: "start",
      period: "year",
      range: ["2026-01-01", "2026-12-31"],
    });
    expect(service.parseTimeKey("end_month_2026_02")).toStrictEqual({
      edge: "end",
      period: "month",
      range: ["2026-02-01", "2026-02-28"],
    });
    expect(service.parseTimeKey("during_week_2026_03_29")).toStrictEqual({
      edge: "during",
      period: "week",
      range: ["2026-03-29", "2026-04-04"],
    });
    expect(service.parseTimeKey("day_2026_03_31")).toStrictEqual({
      edge: "start",
      period: "day",
      range: ["2026-03-31", "2026-03-31"],
    });
    expect(service.parseTimeKey("hour_09")).toStrictEqual({
      edge: "start",
      period: "hour",
      value: 9,
    });
    expect(service.parseTimeKey("end_weekday_4")).toStrictEqual({
      edge: "end",
      period: "weekday",
      value: 4,
    });
    expect(service.parseTimeKey("duration_hours")).toStrictEqual({
      bucket: "hours",
      edge: "start",
      period: "duration",
    });
    expect(service.parseTimeKey("year_bad")).toBeNull();
    expect(service.parseTimeKey("day_2026_02_30")).toBeNull();
    expect(service.parseTimeKey("week_2026_03_30")).toBeNull();
    expect(service.parseTimeKey("during_hour_09")).toBeNull();
    expect(service.parseTimeKey("hour_25")).toBeNull();
    expect(service.parseTimeKey("hour_9")).toBeNull();
    expect(service.parseTimeKey("end_duration_hours")).toBeNull();
    expect(service.parseTimeKey("plain")).toBeNull();
  });

  it("compiles time keys and time rules across start, end, and during edges", () => {
    expect.hasAssertions();

    const lateMarch = createEventRecord({
      durationMinutes: 90,
      endLocalDay: "2026-04-02",
      endLocalHour: 7,
      id: "late-march",
      startLocalDay: "2026-03-31",
      startLocalHour: 9,
    });
    const earlyMarch = createEventRecord({
      durationMinutes: 0,
      endLocalDay: "2026-03-02",
      endLocalHour: 15,
      id: "early-march",
      startLocalDay: "2026-02-28",
      startLocalHour: 22,
    });

    expect(service.isTimePeriod("end-month")).toBe(true);
    expect(service.isTimePeriod("during-day")).toBe(true);
    expect(service.isTimePeriod("text")).toBe(false);
    expect(service.compileTimeKey("month")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("month_2026_03")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("month_2026_03")?.(earlyMarch)).toBe(false);
    expect(service.compileTimeKey("end_month_2026_03")?.(earlyMarch)).toBe(
      true,
    );
    expect(service.compileTimeKey("during_month_2026_03")?.(lateMarch)).toBe(
      true,
    );
    expect(service.compileTimeKey("hour_09")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("end_hour_07")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("weekday_2")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("end_weekday_4")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("duration_hours")?.(lateMarch)).toBe(true);
    expect(service.compileTimeKey("duration_instant")?.(earlyMarch)).toBe(true);
    expect(service.compileTimeKey("month_2026_13")).toBeNull();

    expect(
      service.compileTimeRule("has_any_of", [
        "month_2026_03",
        "month_2026_13",
      ])?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileTimeRule("has_all_of", [
        "month_2026_03",
        "month_2026_13",
      ])?.(lateMarch),
    ).toBe(false);
    expect(
      service.compileTimeRule("is_none_of", ["month_2026_03"])?.(earlyMarch),
    ).toBe(true);
    expect(service.compileTimeRule("has_any_of", [])).toBeNull();
    expect(service.compileTimeRule("has_any_of", ["month_2026_13"])).toBeNull();
  });

  it("extracts bounding date ranges from positive time-key rules", () => {
    expect.hasAssertions();

    expect(
      service.readTimeKeyDateRange(
        rule("month", "has_all_of", "month_2026_03", "weekday_1"),
      ),
    ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    expect(
      service.readTimeKeyDateRange(
        rule("month", "has_any_of", "month_2026_03", "day_2026_04_05"),
      ),
    ).toStrictEqual(["2026-03-01", "2026-04-05"]);
    expect(
      service.readTimeKeyDateRange(
        rule("during_month", "has_any_of", "during_month_2026_03"),
        true,
      ),
    ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    expect(
      service.readTimeKeyDateRange(
        rule("month", "has_any_of", "month_2026_03"),
        true,
      ),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(rule("month", "has_all_of", "weekday_1")),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(
        rule("month", "is_none_of", "month_2026_03"),
      ),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(rule("text", "has_any_of", "month_2026_03")),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(rule("month", "has_any_of")),
    ).toBeNull();
  });
});
