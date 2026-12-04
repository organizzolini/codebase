import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFilterScope } from "./use-filter-scope";

import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";

const FILTER = {
  combinator: "or",
  id: "f",
  rules: [{}, {}],
  type: "group",
} as unknown as EventFilterQuery;

const { scopeFilter } = renderHook(() => useFilterScope()).result.current;

describe(useFilterScope, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterScope());

    expect(result.current).toStrictEqual({
      scopeFilter: expect.any(Function) as unknown,
    });
  });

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
