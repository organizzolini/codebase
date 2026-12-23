import { describe, expect, it } from "vitest";

import { METRIC_SORT_PATTERN, sortSchema } from "./query-string.constants";
import {
  defaultSort,
  toCalendarQuery,
  toQueryString,
} from "./query-string.utilities";

describe("query string", () => {
  describe("sort schema", () => {
    it("reads levels spelled as the API takes them", () => {
      const levels = [{ field: "sign", order: "DESCENDING" }];

      expect(sortSchema.parse(levels)).toStrictEqual(levels);
    });

    it.each([
      [[{ direction: "asc", key: "name" }]],
      [[{ field: "name", order: "asc" }]],
      [[{ field: "", order: "ASCENDING" }]],
      [[{ field: "name", order: "ASCENDING", tag: "sign" }]],
      [{ field: "name", order: "ASCENDING" }],
    ])("refuses %j", (value) => {
      expect(sortSchema.safeParse(value).success).toBe(false);
    });
  });

  describe(toCalendarQuery, () => {
    it("reads the sort and the folded strips into the state", () => {
      expect(
        toCalendarQuery(
          { fold: "sort", sort: [{ field: "name", order: "ASCENDING" }] },
          { layout: "table" },
        ).state,
      ).toStrictEqual({
        display: [],
        folded: ["sort"],
        layout: "table",
        sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
      });
    });

    it("names no sort for a link that names none", () => {
      expect(toCalendarQuery({}, { layout: "table" }).state).toStrictEqual({
        display: [],
        layout: "table",
      });
    });
  });

  describe(toQueryString, () => {
    it.each([
      [{}],
      [{ sort: [{ field: "count", order: "DESCENDING" as const }] }],
      [
        {
          fold: "select,sort",
          sort: [
            { field: "group", order: "ASCENDING" as const },
            { field: "name", order: "ASCENDING" as const },
          ],
        },
      ],
    ])("writes %j back as it was read", (search) => {
      const query = toCalendarQuery(search, { layout: "table" });

      expect(toQueryString(query, { previous: search })).toStrictEqual({
        fold: undefined,
        page: undefined,
        sort: undefined,
        ...search,
      });
    });

    it("leaves out the default sort, keeping the page", () => {
      const state = {
        display: [],
        layout: "table",
        sorting: { levels: defaultSort() },
      };

      expect(toQueryString({ state }, { previous: { page: 2 } })).toStrictEqual(
        {
          fold: undefined,
          page: 2,
          sort: undefined,
        },
      );
    });

    it("returns to the first page when the sort changes", () => {
      const state = {
        display: [],
        layout: "table",
        sorting: { levels: [{ field: "name", order: "ASCENDING" as const }] },
      };

      expect(
        toQueryString({ state }, { previous: { page: 2 } }).page,
      ).toBeUndefined();
    });
  });

  describe("metric sort pattern", () => {
    it("takes a metric's slug, and no tag key or other sort", () => {
      for (const field of ["events", "first-start", "unique-names"]) {
        expect(METRIC_SORT_PATTERN.test(field)).toBe(true);
      }

      for (const field of ["group", "duration", "sign_zodiac_aries"]) {
        expect(METRIC_SORT_PATTERN.test(field)).toBe(false);
      }
    });
  });
});
