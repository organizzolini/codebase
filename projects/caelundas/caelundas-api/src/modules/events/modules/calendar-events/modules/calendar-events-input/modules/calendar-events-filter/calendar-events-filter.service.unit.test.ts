import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../../../testing/attributes/attribute-index";

import { CalendarEventsFilterService } from "./calendar-events-filter.service";

import type { AttributeSpec } from "../../../../../../../../../testing/attributes/attribute-index";

const ATTRIBUTES: AttributeSpec[] = [
  {
    children: [
      { id: "mars", key: "body-mars", name: "Mars", rank: 1 },
      { id: "venus", key: "body-venus", name: "Venus", rank: 2 },
    ],
    flags: { isFilterable: false },
    id: "body",
    key: "body",
    name: "Body",
    rank: 1,
  },
  {
    children: [{ id: "six", key: "harmonic-6", name: "Harmonic 6", rank: 1 }],
    id: "harmonic",
    key: "harmonic",
    name: "Harmonic",
    rank: 2,
  },
  {
    children: [{ id: "years", key: "duration-years", name: "Years", rank: 1 }],
    id: "duration",
    key: "duration",
    name: "Duration",
    rank: 3,
  },
];

/** One condition's rules, as the converter writes them. */
async function convert(node: never): Promise<unknown> {
  const { instance } = await buildTestingModule(CalendarEventsFilterService);

  return instance.toFilterGroup(node, await createAttributeIndex(ATTRIBUTES));
}

/** The group a lone rule stands in. */
function group(
  filterOperator: string,
  path: string,
  values: string[],
  negated = false,
): unknown {
  return {
    combinator: "and",
    groups: [],
    rules: [{ filterOperator, negated, path: [path], values }],
  };
}

/** A condition node. */
function on(field: string, operator: string, ...values: string[]): never {
  // Each test writes its operator as GraphQL sends it, lowercased.
  return { condition: { field, operator, values } } as never;
}

describe(CalendarEventsFilterService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsFilterService);

    expect(instance).toBeInstanceOf(CalendarEventsFilterService);
    expect(
      instance.toFilterGroup(null, await createAttributeIndex([])),
    ).toBeNull();
  });

  it.each([
    [
      on("body", "is", "body-mars"),
      group("is_any_of", "attribute:body", ["body-mars"]),
    ],
    [on("body", "any"), group("is_any_of", "attribute:body", ["body"])],
    [
      on("body", "any", "body-mars"),
      group("is_any_of", "attribute:body", ["body-venus"]),
    ],
    [on("harmonic", "is", "6"), group("eq", "attribute:harmonic", ["6"])],
    [
      on("harmonic", "at-least", "6"),
      group("gte", "attribute:harmonic", ["6"]),
    ],
    [
      on("duration", "is", "duration-years"),
      group("is_any_of", "attribute:duration", ["duration-years"]),
    ],
    [on("duration", "greater-than", "90"), group("gt", "duration", ["90"])],
    [on("duration", "is", "90"), group("eq", "duration", ["90"])],
    [on("hour", "less-than", "5"), group("lt", "hour", ["5"])],
    [on("hour", "between", "4", "16"), group("between", "hour", ["4", "16"])],
    [on("hour", "between", "4", ""), group("gte", "hour", ["4"])],
    [on("hour", "between", "", "16"), group("lte", "hour", ["16"])],
    [on("hour", "is", "hour-05"), group("is_any_of", "hour", ["hour-05"])],
    [on("weekday", "is", "4"), group("is_any_of", "weekday", ["4"])],
    [
      on("end-day", "is", "end-day-2026-03-01"),
      group("is_any_of", "end-day", ["end-day-2026-03-01"]),
    ],
    [on("text", "contains", "Mars"), group("contains", "text", ["Mars"])],
    [
      on("date", "between", "2026-03-01", ""),
      group("between", "date", ["2026-03-01", "9999-12-31"]),
    ],
  ])("writes %j as a rule", async (node, expected) => {
    expect.hasAssertions();

    await expect(convert(node)).resolves.toStrictEqual(expected);
  });

  it("pushes a not down to the rules, flipping the combinators", async () => {
    expect.hasAssertions();

    const node = {
      not: {
        and: [
          on("hour", "is", "4"),
          { or: [on("text", "contains", "a"), { not: on("body", "any") }] },
        ],
      },
    } as never;

    await expect(convert(node)).resolves.toMatchObject({
      combinator: "or",
      groups: [
        {
          combinator: "and",
          rules: [{ negated: true }, { negated: false }],
        },
      ],
      rules: [{ filterOperator: "eq", negated: true }],
    });
  });

  it("asks for every value of an all-of, and either number of an is", async () => {
    expect.hasAssertions();

    await expect(
      convert(on("body", "all-of", "body-mars", "body-venus")),
    ).resolves.toMatchObject({
      combinator: "and",
      rules: [{ values: ["body-mars"] }, { values: ["body-venus"] }],
    });
    await expect(convert(on("hour", "is", "4", "5"))).resolves.toMatchObject({
      combinator: "or",
      rules: [{ values: ["4"] }, { values: ["5"] }],
    });
  });

  it("keeps nothing when every value is excepted", async () => {
    expect.hasAssertions();

    await expect(
      convert(on("body", "any", "body-mars", "body-venus")),
    ).resolves.toMatchObject({
      combinator: "and",
      rules: [{ negated: false }, { negated: true }],
    });
  });

  it.each([
    [on("planet", "is", "mars"), /Unknown attribute "planet"/],
    [on("body", "contains", "Mars"), /does not take "contains"/],
    [on("weekday", "at-least", "4"), /does not take "at-least"/],
    [on("date", "is", "2026-03-01"), /does not take "is"/],
    [on("attribute:body", "is", "body-mars"), /Unknown attribute/],
  ])("refuses %j", async (node, message) => {
    expect.hasAssertions();

    await expect(convert(node)).rejects.toThrow(message);
  });
});
