import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import { useAttributePicks } from "./use-attribute-picks";
import { useLevelToggle } from "../use-level-toggle/use-level-toggle";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";

const { pickedSlugs } = renderHook(() => useAttributePicks()).result.current;
const { toggleLevel } = renderHook(() => useLevelToggle()).result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

const EMPTY: QueryState = {
  display: [],
  filtering: { rules: [] },
  layout: "table",
};

const rule = (
  field: string,
  operator: QueryFilterRule["operator"],
  values: readonly string[] = [],
  facts: Partial<QueryFilterRule> = {},
): QueryFilterRule => ({ field, operator, values, ...facts });

const filtered = (...rules: readonly QueryFilterRule[]): QueryState => ({
  ...EMPTY,
  filtering: { rules },
});

const grouped = (...levels: readonly string[]): QueryState => ({
  ...EMPTY,
  grouping: { levels },
});

describe("attribute menu", () => {
  describe("what a query names that is not loaded", () => {
    it("ticks no values for a filter on it", () => {
      const query = filtered(rule("tone", "ANY"));

      expect([...pickedSlugs(INDEX, query, { strip: "filter" })]).toStrictEqual(
        [],
      );
    });

    it("keeps a level of it, which stands for itself", () => {
      const query = grouped("tone");

      expect([...pickedSlugs(INDEX, query, { strip: "group" })]).toStrictEqual([
        "tone",
      ]);
      expect(
        toggleLevel(INDEX, query, { path: ["look", "color"], strip: "group" })
          .grouping?.levels,
      ).toStrictEqual(["tone", "color"]);
    });
  });
});
