import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../../../testing/event-record";
import { createTagIndex } from "../../../../../../../testing/tags/tag-index";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import { EventFilterNumbersService } from "./event-filter-numbers.service";

import type { EventFilterRule } from "../../filtering.types";

const numbers = new EventFilterNumbersService(new EventFilterValuesService());
const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const HARMONIC = "0199b1a0-0000-7000-8000-000000000002";

/** A rule, the negation off. */
function rule(operator: string, ...operands: string[]): EventFilterRule {
  return { negated: false, operator, path: ["x"], values: operands };
}

describe(EventFilterNumbersService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventFilterNumbersService, {
      providers: [EventFilterValuesService],
    });

    expect(instance).toBeInstanceOf(EventFilterNumbersService);
  });

  it("compiles a comparison, a range and a negation, or none for an unusable rule", () => {
    expect.hasAssertions();

    expect(numbers.compileNumberCondition(rule("gt", "5"))?.test(6)).toBe(true);
    expect(numbers.compileNumberCondition(rule("neq", "5"))?.negated).toBe(
      true,
    );
    expect(
      numbers.compileNumberCondition(rule("not_between", "1", "3")),
    ).toMatchObject({ negated: true });
    expect(
      numbers.compileNumberCondition(rule("between", "1", "3"))?.test(2),
    ).toBe(true);
    expect(numbers.compileNumberCondition(rule("gt", "x"))).toBeNull();
    expect(numbers.compileNumberCondition(rule("between", "1"))).toBeNull();
    expect(numbers.compileNumberCondition(rule("sideways", "1"))).toBeNull();
  });

  it("tests the hour or the duration of an event, or compiles none", () => {
    expect.hasAssertions();

    const event = createEventRecord({
      durationMinutes: 90,
      id: "a",
      startLocalHour: 7,
    });

    expect(
      numbers.compileCalendarNumberRule(rule("gt", "5"), "hour")?.(event),
    ).toBe(true);
    expect(
      numbers.compileCalendarNumberRule(
        rule("gt", "100"),
        "duration-minutes",
      )?.(event),
    ).toBe(false);
    expect(
      numbers.compileCalendarNumberRule(rule("gt", "x"), "hour"),
    ).toBeNull();
  });

  it("knows which operators and fields compare numbers", () => {
    expect.hasAssertions();

    expect(numbers.isCalendarNumberRule("duration-minutes", "between")).toBe(
      true,
    );
    expect(numbers.isCalendarNumberRule("hour", "gt")).toBe(true);
    expect(numbers.isCalendarNumberRule("hour", "between")).toBe(false);
    expect(numbers.isCalendarNumberRule("date", "gt")).toBe(false);
    expect(numbers.isNumberOperator("sideways")).toBe(false);
  });

  it("tests the number a tag's name ends in by root key, or compiles none", async () => {
    expect.hasAssertions();

    const index = await createTagIndex([
      {
        children: [
          { id: HARMONIC, key: "aspect_harmonic-6", name: "Harmonic 6" },
        ],
        id: ROOT,
        key: "aspect",
        name: "Aspect",
      },
    ]);
    const matching = createEventRecord({
      allTagIds: new Set([HARMONIC]),
      id: "a",
    });
    const plain = createEventRecord({ allTagIds: new Set([ROOT]), id: "b" });
    const test = numbers.compileTagNumberRule("aspect", rule("eq", "6"), index);
    const unknown = numbers.compileTagNumberRule(
      "sign_zodiac_nowhere",
      rule("eq", "6"),
      index,
    );

    expect(test?.(matching)).toBe(true);
    expect(test?.(plain)).toBe(false);
    expect(unknown?.(matching)).toBe(false);
    expect(
      numbers.compileTagNumberRule("aspect", rule("gt", "x"), index),
    ).toBeNull();
  });
});
