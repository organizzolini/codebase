import { describe, expect, it } from "vitest";

import {
  toSortLevels,
  toUrlDirection,
  toUrlKey,
  toUrlSorts,
} from "./sort-strip.utilities";

describe("sort-strip utilities", () => {
  describe(toSortLevels, () => {
    it("writes each sort as one level of the API's sort input, in order", () => {
      expect(
        toSortLevels([
          { direction: "asc", key: "name" },
          { direction: "desc", key: "tag", tag: "tag:body" },
          { direction: "asc", key: "metric", metric: "events" },
        ]),
      ).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
        { sortDirection: "DESC", sortKey: "TAG", tag: "tag:body" },
        { metric: "events", sortDirection: "ASC", sortKey: "METRIC" },
      ]);
    });

    it("writes no levels for no sorts", () => {
      expect(toSortLevels(undefined)).toStrictEqual([]);
    });
  });

  describe(toUrlDirection, () => {
    it("reads the API's direction as the link's, none as none", () => {
      expect(toUrlDirection("ASC")).toBe("asc");
      expect(toUrlDirection("DESC")).toBe("desc");
      expect(toUrlDirection(null)).toBeUndefined();
      expect(toUrlDirection(undefined)).toBeUndefined();
    });
  });

  describe(toUrlKey, () => {
    it("reads the API's key as the link's, none as none", () => {
      expect(toUrlKey({ sortKey: "ORDER" })).toBe("order");
      expect(toUrlKey({ sortKey: "METRIC" })).toBe("metric");
      expect(toUrlKey({})).toBeUndefined();
    });
  });

  describe(toUrlSorts, () => {
    it("reads each level back as the link's sort, the inverse of toSortLevels", () => {
      const sorts = [
        { direction: "asc", key: "name" },
        { direction: "desc", key: "tag", tag: "tag:body" },
        { direction: "asc", key: "metric", metric: "events" },
      ] as const;

      expect(toUrlSorts(toSortLevels(sorts))).toStrictEqual(sorts);
    });

    it("keeps none as none, and a level without a key out", () => {
      expect(toUrlSorts(undefined)).toBeUndefined();
      expect(toUrlSorts([{ sortDirection: "ASC" }])).toStrictEqual([]);
    });
  });
});
