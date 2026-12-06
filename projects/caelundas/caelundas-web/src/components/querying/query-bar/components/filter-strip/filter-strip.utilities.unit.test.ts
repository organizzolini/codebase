import { describe, expect, it } from "vitest";

import {
  isRequiredFilterRule,
  listFoldedFilterNames,
} from "./filter-strip.utilities";

import type { FilterRule } from "@codebase/presentation";

const DATE: FilterRule = {
  id: "date",
  operator: "between",
  path: ["date"],
  type: "rule",
  value: undefined,
};
const WEEKDAY: FilterRule = { ...DATE, id: "weekday", path: ["weekday"] };
const FIELDS = [{ id: "weekday", label: "Weekday" }];

describe("filter-strip utilities", () => {
  describe(isRequiredFilterRule, () => {
    it("is true for the date range alone", () => {
      expect(isRequiredFilterRule(DATE)).toBe(true);
      expect(isRequiredFilterRule(WEEKDAY)).toBe(false);
    });
  });

  describe(listFoldedFilterNames, () => {
    it("names the field of each rule a fold hides, and leaves out the date range", () => {
      expect(
        listFoldedFilterNames(
          [DATE, WEEKDAY, { ...WEEKDAY, path: [] }],
          FIELDS,
        ),
      ).toStrictEqual(["Weekday", ""]);
    });

    it("falls back to the field's id when no field is known", () => {
      expect(
        listFoldedFilterNames([{ ...WEEKDAY, path: ["hour"] }], FIELDS),
      ).toStrictEqual(["hour"]);
    });
  });
});
