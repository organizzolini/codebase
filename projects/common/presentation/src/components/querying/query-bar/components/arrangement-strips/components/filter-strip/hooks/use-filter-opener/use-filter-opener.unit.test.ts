import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../query-bar.fixtures";

import type { QueryFilterRule } from "../../../../../../query-bar.types";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useFilterOpener } from "./use-filter-opener";

const { toGroupRows } = renderHook(() => useMenuNodes()).result.current;
const { toOpener, toPickedValues } = renderHook(() => useFilterOpener()).result
  .current;

const EVEN = {
  field: "parity",
  operator: "IS",
  values: ["even"],
} as const;

const RANGE = {
  field: "digits",
  operator: "BETWEEN",
  values: ["4", ""],
} as const;

const RULES: readonly QueryFilterRule[] = [
  { ...EVEN, negated: true },
  { ...EVEN, values: ["odd"] },
  EVEN,
  RANGE,
];

describe("filter strip utilities", () => {
  describe(toPickedValues, () => {
    it("ticks each field and each group's first any rule", () => {
      expect(toPickedValues(RULES, new Set())).toStrictEqual([
        "parity/odd",
        "range:digits",
      ]);
    });
  });

  describe("toOpener", () => {
    it("keeps a category, a disabled and a solo text leaf on an attribute", () => {
      const parity = {
        category: "Kinds",
        continuous: { kind: "text", operators: ["CONTAINS"] },
        disabled: true,
        discrete: { options: [{ name: "Even", slug: "even" }] },
        keywords: ["odd"],
        name: "Parity",
        slug: "parity",
        strips: ["filter"],
      } as const;
      const { items, targets } = toOpener(
        { ...CATALOG, attributes: [parity] },
        [],
        toGroupRows([parity], false),
      );

      expect(items).toMatchObject([
        {
          children: [
            {
              children: [
                { value: "parity/even" },
                { solo: true, value: "text:parity" },
              ],
              disabled: true,
              value: "parity",
            },
          ],
          label: "Kinds",
        },
      ]);
      expect(targets).toMatchObject([
        {
          children: [
            { disabled: true, keywords: ["odd"], value: "both:parity" },
          ],
        },
      ]);
    });
  });
});
