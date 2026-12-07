import { describe, expect, it } from "vitest";

import { toEventSortInput } from "./sort-strip.utilities";

describe("sort-strip utilities", () => {
  describe(toEventSortInput, () => {
    it("writes each sort as one level of the API's sort input, in order, a metric sort having none", () => {
      expect(
        toEventSortInput([
          { direction: "asc", key: "name" },
          { direction: "desc", key: "tag", tag: "tag:body" },
          { direction: "asc", key: "metric", metric: "events" },
        ]),
      ).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "tag:body" },
      ]);
    });

    it("writes a sort by first as one by start", () => {
      expect(
        toEventSortInput([{ direction: "asc", key: "first" }]),
      ).toStrictEqual([{ sortDirection: "ASC", sortKey: "START" }]);
    });

    it("writes no levels for no sorts", () => {
      expect(toEventSortInput([])).toStrictEqual([]);
    });
  });
});
