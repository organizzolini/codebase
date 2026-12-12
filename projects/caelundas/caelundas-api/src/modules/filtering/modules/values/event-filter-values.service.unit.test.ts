import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../testing/event-record";
import { createTagIndex } from "../../../../../testing/tags/tag-index";

import { EventFilterNumbersService } from "./event-filter-numbers.service";
import { EventFilterValuesService } from "./event-filter-values.service";

import type { EventFilterRule } from "../../filtering.types";

const values = new EventFilterValuesService();
const numbers = new EventFilterNumbersService(values);
const BOUNDS = { maximum: 23, minimum: 0 };
const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const HARMONIC = "0199b1a0-0000-7000-8000-000000000002";

/** A rule, the negation off. */
function rule(operator: string, ...operands: string[]): EventFilterRule {
  return { negated: false, operator, path: ["x"], values: operands };
}

describe("filter value readers", () => {
  describe(EventFilterValuesService, () => {
    it("reads a range of days in order, or none", () => {
      expect.hasAssertions();

      expect(values.readDateRange(["2026-03-01", "2026-03-02"])).toStrictEqual([
        "2026-03-01",
        "2026-03-02",
      ]);
      expect(values.readDateRange(["2026-03-02", "2026-03-01"])).toBeNull();
      expect(values.readDateRange(["2026-03-01"])).toBeNull();
      expect(values.readDateRange(["2026-03-01", "soon"])).toBeNull();
    });

    it("reads a range of whole numbers in bounds and in order, or none", () => {
      expect.hasAssertions();

      expect(values.readIntegerRange(["1", "5"], BOUNDS)).toStrictEqual([1, 5]);
      expect(values.readIntegerRange(["5", "1"], BOUNDS)).toBeNull();
      expect(values.readIntegerRange(["1", "x"], BOUNDS)).toBeNull();
      expect(values.readIntegerRange(["1"], BOUNDS)).toBeNull();
      expect(values.readIntegerRange(["1", "30"], BOUNDS)).toBeNull();
    });

    it("keeps the distinct whole numbers in bounds", () => {
      expect.hasAssertions();

      expect(
        values.readIntegers(["1", "1", "x", "99", " +3 "], BOUNDS),
      ).toStrictEqual([1, 3]);
    });

    it("reads a range of numbers, or none", () => {
      expect.hasAssertions();

      expect(values.readNumberRange(["1.5", "2e1"])).toStrictEqual([1.5, 20]);
      expect(values.readNumberRange(["3", "1"])).toBeNull();
      expect(values.readNumberRange(["1"])).toBeNull();
      expect(values.readNumberRange(["x", "1"])).toBeNull();
      expect(values.readNumberRange(["1", "x"])).toBeNull();
    });

    it("reads one number, or none, and the distinct texts", () => {
      expect.hasAssertions();

      expect(values.readSingleNumber(["4"])).toStrictEqual([4]);
      expect(values.readSingleNumber([])).toBeNull();
      expect(values.readSingleNumber(["4", "5"])).toBeNull();
      expect(values.readSingleNumber(["four"])).toBeNull();
      expect(values.readTexts(["a", "", "a", "b"])).toStrictEqual(["a", "b"]);
    });
  });

  describe(EventFilterNumbersService, () => {
    it("compiles a comparison, a range and a negation, or none for an unusable rule", () => {
      expect.hasAssertions();

      expect(numbers.compileNumberCondition(rule("gt", "5"))?.test(6)).toBe(
        true,
      );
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

    it("tests the number a tag's name ends in, or compiles none", async () => {
      expect.hasAssertions();

      const index = await createTagIndex([
        {
          children: [{ id: HARMONIC, name: "Harmonic 6" }],
          id: ROOT,
          name: "Root",
        },
      ]);
      const matching = createEventRecord({
        allTagIds: new Set([HARMONIC]),
        id: "a",
      });
      const plain = createEventRecord({ allTagIds: new Set([ROOT]), id: "b" });
      const test = numbers.compileTagNumberRule(ROOT, rule("eq", "6"), index);

      expect(test?.(matching)).toBe(true);
      expect(test?.(plain)).toBe(false);
      expect(
        numbers.compileTagNumberRule(ROOT, rule("gt", "x"), index),
      ).toBeNull();
    });
  });
});
