import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../../../../testing/event-filters";

import { useFilterFieldFacet } from "./use-filter-field-facet";

import type {
  EventFilterField,
  EventFilterNode,
} from "../../../../../use-filter-query/event-filters.types";

const WEEKDAY: Pick<EventFilterField, "defaultOperator" | "id"> = {
  defaultOperator: "is_any_of",
  id: "weekday",
};

const { createFieldItems, moveRuleField } = renderHook(() =>
  useFilterFieldFacet(),
).result.current;

describe(useFilterFieldFacet, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterFieldFacet());

    expect(result.current).toStrictEqual({
      createFieldItems: expect.any(Function),
      moveRuleField: expect.any(Function),
    });
  });

  describe(createFieldItems, () => {
    it("nests tag fields under their headings, the other fields after them", () => {
      const items = createFieldItems([
        { id: "hour", label: "Hour", type: "number" },
        {
          id: "tag:sign",
          label: "Sign",
          section: "Zodiac",
          type: "multiselect",
        },
      ]);

      expect(items.map((item) => item.label)).toStrictEqual(["Zodiac", "Hour"]);
      expect(items[0]?.data).toStrictEqual({ folder: true });
      expect(items[0]?.children?.map((child) => child.value)).toStrictEqual([
        "tag:sign",
      ]);
    });

    it("lists plain fields alone when there is no tag field", () => {
      const items = createFieldItems([
        { id: "hour", label: "Hour", type: "number" },
      ]);

      expect(items.map((item) => item.value)).toStrictEqual(["hour"]);
    });
  });

  describe(moveRuleField, () => {
    const sign = fieldRule("tag:sign", "is_any_of", ["aries"], { id: "sign" });
    const hour = fieldRule("hour", "eq", [3], { id: "hour" });

    it("resets the operator and values to the new field's", () => {
      const next = moveRuleField(filterGroup("and", sign), "sign", WEEKDAY);

      expect(next.rules).toStrictEqual([
        {
          id: "sign",
          operator: "is_any_of",
          path: ["weekday"],
          type: "rule",
          value: null,
        },
      ]);
    });

    it("leaves the operator empty for a field with no default", () => {
      const next = moveRuleField(filterGroup("and", sign), "sign", {
        id: "weekday",
      });

      expect(next.rules).toStrictEqual([
        {
          id: "sign",
          operator: "",
          path: ["weekday"],
          type: "rule",
          value: null,
        },
      ]);
    });

    it("keeps a group the moved rule leaves other rules in", () => {
      const weekday = fieldRule("weekday", "is_any_of", [1], { id: "weekday" });
      const nested: EventFilterNode = {
        combinator: "or",
        id: "nested",
        rules: [weekday, hour],
        type: "group",
      };
      const next = moveRuleField(
        filterGroup("and", sign, nested),
        "sign",
        WEEKDAY,
      );

      expect(next.rules).toStrictEqual([
        { ...weekday, id: "sign" },
        { ...nested, rules: [hour] },
      ]);
    });

    it("moves a rule already on the field, dropping it from its old spot", () => {
      const weekday = fieldRule("weekday", "is_none_of", [1], {
        id: "weekday",
      });
      const next = moveRuleField(
        filterGroup("and", sign, hour, weekday),
        "sign",
        WEEKDAY,
      );

      expect(next.rules).toStrictEqual([{ ...weekday, id: "sign" }, hour]);
    });

    it("drops a group the moved rule empties", () => {
      const weekday = fieldRule("weekday", "is_any_of", [1], { id: "weekday" });
      const nested: EventFilterNode = {
        combinator: "or",
        id: "nested",
        rules: [weekday],
        type: "group",
      };
      const next = moveRuleField(
        filterGroup("and", sign, nested),
        "sign",
        WEEKDAY,
      );

      expect(next.rules).toHaveLength(1);
    });

    it("leaves the query when the field is the rule's own or the rule is unknown", () => {
      const query = filterGroup("and", sign);

      expect(moveRuleField(query, "sign", { id: "tag:sign" })).toBe(query);
      expect(moveRuleField(query, "missing", WEEKDAY)).toBe(query);
    });
  });
});
