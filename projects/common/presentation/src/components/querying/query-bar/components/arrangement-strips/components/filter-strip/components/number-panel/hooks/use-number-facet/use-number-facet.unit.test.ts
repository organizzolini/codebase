import { renderHook, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../../../../query-bar.fixtures";

import type {
  QueryFilterRule,
  QueryNumberOperator,
} from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";
import { useFilterRules } from "../../../../hooks/use-filter-rules/use-filter-rules";
import { useNumberFacet } from "./use-number-facet";

const { toFilterLimit } = renderHook(() => useFilterRules()).result.current;
const { toNumberFacet } = renderHook(() => useNumberFacet()).result.current;

/** A lone comparison's context, comparing in all the words. */
function toContext(
  rule: QueryFilterRule,
  onRules: (rules: readonly QueryFilterRule[]) => void,
  maximum?: number,
): FilterFacetContext {
  const operators: QueryNumberOperator[] = [
    "EQ",
    "GT",
    "BETWEEN",
    "NOT_BETWEEN",
  ];

  return {
    catalog: {
      ...CATALOG,
      attributes: [
        {
          continuous: { kind: "number", operators },
          name: "Digits",
          slug: "digits",
          strips: ["filter"],
        },
      ],
    },
    failedAttributes: [],
    index: 0,
    isKept: false,
    onLoadOptions: undefined,
    onRules,
    options: {},
    renderPanel: vi.fn<() => never>(),
    renderTextPanel: vi.fn<() => never>(),
    rules: [rule],
    targets: [],
    texts: new Set(),
    toLimit: toFilterLimit(maximum),
  };
}

describe("toNumberFacet", () => {
  it("names a comparison in words, asking for its value", () => {
    const rule = { field: "digits", operator: "LTE", values: [] } as const;
    const facet = toNumberFacet(rule, {
      catalog: CATALOG,
      failedAttributes: [],
      index: 0,
      isKept: false,
      onLoadOptions: undefined,
      onRules: vi.fn<() => void>(),
      options: {},
      renderPanel: vi.fn<() => never>(),
      renderTextPanel: vi.fn<() => never>(),
      rules: [rule],
      targets: [],
      texts: new Set(),
      toLimit: () => undefined,
    });

    expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
      "is at most",
      "Enter...",
    ]);
  });

  it.each<[QueryNumberOperator, string[], QueryNumberOperator, string[]]>([
    ["EQ", ["5"], "BETWEEN", []],
    ["EQ", ["5"], "NOT_BETWEEN", []],
    ["EQ", ["5"], "GT", ["5"]],
    ["BETWEEN", ["3", "9"], "EQ", ["3"]],
    ["BETWEEN", ["3", "9"], "NOT_BETWEEN", ["3", "9"]],
  ])("switches %s %j to %s, holding %j", (operator, values, next, expected) => {
    const rule = { field: "digits", operator, values };
    const onRules = vi.fn<(rules: readonly QueryFilterRule[]) => void>();
    const facet = toNumberFacet(rule, toContext(rule, onRules));

    facet.segments?.[0]?.menu?.onValueChange([next]);

    expect(onRules).toHaveBeenCalledWith([
      { field: "digits", operator: next, values: expected },
    ]);
  });

  it("lets a single value be edited at a cap of just its parts", () => {
    const rule = { field: "digits", operator: "EQ", values: ["5"] } as const;
    const facet = toNumberFacet(
      rule,
      toContext(rule, () => {}, 3),
    );

    render(facet.segments?.[1]?.panel?.(() => {}));

    expect(screen.queryByText(/^Filter limit/u)).toBeNull();
  });
});
