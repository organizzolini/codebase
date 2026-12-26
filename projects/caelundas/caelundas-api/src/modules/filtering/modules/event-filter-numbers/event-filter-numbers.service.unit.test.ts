import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../testing/attributes/attribute-index";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import { EventFilterNumbersService } from "./event-filter-numbers.service";

import type { EventFilterRule } from "../../filtering.types";

const numbers = new EventFilterNumbersService(new EventFilterValuesService());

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

  it("reads a comparison, a range and a negation, or none for an unusable rule", () => {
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

  it("lists no attribute for a root the graph does not have", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([
      { id: "decan", name: "Decan 1" },
    ]);

    const condition = numbers.compileNumberCondition(rule("gt", "0"));

    expect(
      condition && numbers.listAttributeNumberIds("nobody", condition, index),
    ).toStrictEqual([]);
  });
});
