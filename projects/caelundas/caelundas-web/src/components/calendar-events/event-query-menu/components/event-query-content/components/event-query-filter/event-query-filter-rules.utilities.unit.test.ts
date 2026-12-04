import { describe, expect, it } from "vitest";

import { scopeFilter } from "./event-query-filter-rules.utilities";

import type { EventFilterQuery } from "../../../../../../calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

const FILTER = {
  combinator: "or",
  id: "f",
  rules: [{}, {}],
  type: "group",
} as unknown as EventFilterQuery;

describe(scopeFilter, () => {
  it("wraps an OR of several rules whole", () => {
    expect(scopeFilter(FILTER)).toStrictEqual({
      combinator: "and",
      id: "f-menu",
      rules: [FILTER],
      type: "group",
    });
  });

  it("leaves any other filter as it is", () => {
    const and = { ...FILTER, combinator: "and" } as EventFilterQuery;

    expect(scopeFilter(and)).toBe(and);
  });
});
