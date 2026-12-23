import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createEventRecord,
  OPEN_EDGES,
} from "../../../../../testing/event-record";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import {
  CALENDAR_FIELD_IDS,
  DURATION_BUCKETS,
} from "./event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";

import type { EventFilterRule } from "../../filtering.types";

const valuesService = new EventFilterValuesService();
const service = new EventFilterCalendarFieldsService(
  new EventFilterTimeKeysService(valuesService),
  valuesService,
);

/** A rule on a field, the negation off. */
function rule(
  field: string,
  operator: string,
  ...operands: string[]
): EventFilterRule {
  return { negated: false, operator, path: [field], values: operands };
}

describe(EventFilterCalendarFieldsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      EventFilterCalendarFieldsService,
      { providers: [EventFilterTimeKeysService, EventFilterValuesService] },
    );

    expect(instance).toBeInstanceOf(EventFilterCalendarFieldsService);
  });

  it("tests whether an event overlaps a range of days, or its opposite", () => {
    expect.hasAssertions();

    const event = createEventRecord({ id: "a" });
    const between = service.compileCalendarRule(
      rule("date", "between", "2026-03-01", "2026-03-02"),
    );
    const outside = service.compileCalendarRule(
      rule("date", "not_between", "2026-03-01", "2026-03-02"),
    );

    expect(between?.(event)).toBe(true);
    expect(outside?.(event)).toBe(false);
  });

  it("keeps an open event inside every date range", () => {
    expect.hasAssertions();

    const open = createEventRecord({ ...OPEN_EDGES, id: "open" });

    expect(
      service.compileCalendarRule(
        rule("date", "between", "2026-02-01", "2026-02-02"),
      )?.(open),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("date", "not_between", "2026-03-02", "2026-03-03"),
      )?.(open),
    ).toBe(false);
  });

  it("counts an open event among the longest", () => {
    expect.hasAssertions();

    const open = createEventRecord({ ...OPEN_EDGES, id: "open" });

    expect(
      service.compileCalendarRule(
        rule(
          CALENDAR_FIELD_IDS.duration,
          "is_any_of",
          DURATION_BUCKETS.at(-1)?.value ?? "",
        ),
      )?.(open),
    ).toBe(true);
  });

  it.each([
    ["duration", "is_none_of", "is_any_of", [DURATION_BUCKETS[0]?.value ?? ""]],
    ["hour", "not_between", "between", ["0", "12"]],
    ["weekday", "is_none_of", "is_any_of", ["0"]],
  ] as const)(
    "keeps an open event out of a %s rule and in its opposite",
    (field, negative, positive, values) => {
      expect.hasAssertions();

      const open = createEventRecord({ ...OPEN_EDGES, id: "open" });

      const holds = (operator: string): boolean | undefined =>
        service.compileCalendarRule(
          rule(CALENDAR_FIELD_IDS[field], operator, ...values),
        )?.(open);

      expect(holds(positive)).toBe(false);
      expect(holds(negative)).toBe(true);
    },
  );

  it("finds text in the name of an event whatever its case", () => {
    expect.hasAssertions();

    const event = createEventRecord({ id: "Solar Eclipse" });
    const test = service.compileCalendarRule(
      rule("text", "contains", "ECLIPSE"),
    );

    expect(test?.(event)).toBe(true);
  });

  it("compiles none for an unfinished rule or an unknown field", () => {
    expect.hasAssertions();

    expect(
      service.compileCalendarRule(rule("date", "between", "2026-03-01")),
    ).toBeNull();
    expect(service.compileCalendarRule(rule("sideways", "between"))).toBeNull();
    expect(
      service.compileCalendarRule(rule("temporality", "is_any_of", "Instant")),
    ).toBeNull();
  });

  it("compiles time-key rules on start, end and during edges, and parses all period shapes", () => {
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

    const startMonth = service.compileCalendarRule(
      rule("month", "is_any_of", "month_2026_03"),
    );
    const endMonth = service.compileCalendarRule(
      rule("end_month", "is_any_of", "end_month_2026_03"),
    );
    const duringMonth = service.compileCalendarRule(
      rule("during_month", "is_any_of", "during_month_2026_03"),
    );

    expect(startMonth?.(lateMarch)).toBe(true);
    expect(startMonth?.(earlyMarch)).toBe(false);
    expect(endMonth?.(lateMarch)).toBe(false);
    expect(endMonth?.(earlyMarch)).toBe(true);
    expect(duringMonth?.(lateMarch)).toBe(true);
    expect(duringMonth?.(earlyMarch)).toBe(true);

    expect(
      service.compileCalendarRule(rule("year", "is_any_of", "year_2026"))?.(
        lateMarch,
      ),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("week", "is_any_of", "week_2026_03_29"),
      )?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(rule("day", "is_any_of", "day_2026_03_31"))?.(
        lateMarch,
      ),
    ).toBe(true);
    expect(
      service.compileCalendarRule(rule("weekday", "is_any_of", "weekday_2"))?.(
        lateMarch,
      ),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("end_weekday", "is_any_of", "end_weekday_4"),
      )?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(rule("hour", "is_any_of", "hour_09"))?.(
        lateMarch,
      ),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("end_hour", "is_any_of", "end_hour_07"),
      )?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("duration", "is_any_of", "duration_hours"),
      )?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("duration", "is_any_of", "duration_instant"),
      )?.(earlyMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(rule("month", "is_any_of", "month_2026_13")),
    ).toBeNull();
    expect(
      service.compileCalendarRule(
        rule("month", "is_any_of", "month_2026_03", "month_2026_13"),
      )?.(lateMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(
        rule("month", "is_any_of", "month_2026_03", "month_2026_13"),
      )?.(earlyMarch),
    ).toBe(false);
    expect(
      service.compileCalendarRule(
        rule("month", "is_none_of", "month_2026_03", "month_2026_13"),
      )?.(earlyMarch),
    ).toBe(true);
    expect(
      service.compileCalendarRule(rule("week", "is_any_of", "week_2026_03_30")),
    ).toBeNull();
    expect(
      service.compileCalendarRule(
        rule("during_hour", "is_any_of", "during_hour_09"),
      ),
    ).toBeNull();
    expect(
      service.compileCalendarRule(
        rule("during-month", "is_none_of", "during_month_2026_03"),
      )?.(earlyMarch),
    ).toBe(false);
    expect(service.compileCalendarRule(rule("month", "is_any_of"))).toBeNull();
    expect(service.parseTimeKey("year_bad")).toBeNull();
    expect(service.parseTimeKey("day_2026_02_30")).toBeNull();
    expect(service.parseTimeKey("hour_25")).toBeNull();
    expect(service.parseTimeKey("hour_9")).toBeNull();
    expect(service.parseTimeKey("end_duration_hours")).toBeNull();
    expect(service.parseTimeKey("plain")).toBeNull();
    expect(
      service.readTimeKeyDateRange(
        rule("month", "is_none_of", "month_2026_03"),
      ),
    ).toBeNull();
    expect(
      service.readTimeKeyDateRange(rule("text", "is_any_of", "month_2026_03")),
    ).toBeNull();
    expect(service.readTimeKeyDateRange(rule("month", "is_any_of"))).toBeNull();
  });
});
