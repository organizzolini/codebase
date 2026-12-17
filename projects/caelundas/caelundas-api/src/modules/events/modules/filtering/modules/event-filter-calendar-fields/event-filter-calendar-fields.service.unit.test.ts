import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";

import type { EventFilterRule } from "../../filtering.types";

const service = new EventFilterCalendarFieldsService(
  new EventFilterValuesService(),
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
      { providers: [EventFilterValuesService] },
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
  });
});
