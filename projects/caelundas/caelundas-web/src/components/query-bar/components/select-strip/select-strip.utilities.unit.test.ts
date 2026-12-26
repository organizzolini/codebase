import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/metrics/metric-catalog";

import { restrictSortKeys, toColumnsSearch } from "./select-strip.utilities";

describe("select strip utilities", () => {
  describe("sorts of hidden columns", () => {
    const sortsLeft = (
      fields: readonly string[],
      columns: readonly string[],
    ): string[] | undefined =>
      toColumnsSearch(
        {
          sorting: {
            levels: fields.map((field) => ({
              field,
              order: "ASCENDING" as const,
            })),
          },
        },
        columns,
        CATALOG,
      ).sorting?.levels.map((level) => level.field);

    it("takes the sorts of an unselected column away, whichever it is", () => {
      const sorts = ["name", "duration", "start"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(["name"]);
      expect(sortsLeft(sorts, ["duration"])).toStrictEqual(["duration"]);
      expect(sortsLeft(["start"], ["name"])).toBeUndefined();
    });

    it("keeps Attributes, Event count and metrics, which depend on no column", () => {
      const sorts = ["group", "count", "progressive-events"];

      expect(sortsLeft(sorts, ["name"])).toStrictEqual(sorts);
    });

    it("takes an attribute field's sort away with its column", () => {
      expect(sortsLeft(["body"], ["name"])).toBeUndefined();
      expect(sortsLeft(["event-subtype"], ["name"])).toBeUndefined();
      expect(sortsLeft(["body", "sign"], ["body"])).toStrictEqual(["body"]);
    });

    it("offers Attributes and Event count always, the rest with their column", () => {
      expect(restrictSortKeys([])).toStrictEqual(["group", "count"]);
      expect(restrictSortKeys(["duration", "start"])).toStrictEqual([
        "group",
        "count",
        "duration",
        "start",
      ]);
    });
  });
});
