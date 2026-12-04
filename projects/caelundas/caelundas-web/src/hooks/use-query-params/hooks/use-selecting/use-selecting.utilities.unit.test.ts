import { describe, expect, it } from "vitest";

import { toColumnsSearch, toMetricsChange } from "./use-selecting.utilities";

describe("use-selecting utilities", () => {
  describe(toColumnsSearch, () => {
    it("writes the columns, takes the first page back and drops the sorts of a hidden column", () => {
      const sort = [
        { direction: "asc", key: "name" },
        { direction: "desc", key: "duration" },
      ] as const;

      expect(
        toColumnsSearch({ page: 3, sort }, ["name", "start"], []),
      ).toStrictEqual({
        page: undefined,
        "select.columns": ["name", "start"],
        sort: [sort[0]],
      });
    });
  });

  describe(toMetricsChange, () => {
    it("drops an empty list for the layout's defaults", () => {
      expect(toMetricsChange([])).toStrictEqual({
        "select.metrics": undefined,
      });
      expect(toMetricsChange(undefined)).toStrictEqual({
        "select.metrics": undefined,
      });
      expect(toMetricsChange(["events"])).toStrictEqual({
        "select.metrics": ["events"],
      });
    });
  });
});
