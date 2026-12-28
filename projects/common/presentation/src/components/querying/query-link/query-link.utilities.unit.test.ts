import { describe, expect, it } from "vitest";

import { hasScoredRule } from "../query-bar/query-bar.utilities";

import { fitOpen, readQuery, toLevelPage } from "./query-link.utilities";

import type { QueryFilterRule, QueryState } from "../query-bar/query-bar.types";
import type { QueryReadOptions } from "./query-link.types";

const OPTIONS: QueryReadOptions = { layout: "grid", layouts: ["grid", "rows"] };

const NOTHING_OPEN: QueryState = { display: [], layout: "grid" };

/** A query as a router writes it into a link, one parameter per part. */
function writeQuery(query: Partial<QueryState>): Record<string, unknown> {
  const written = new URLSearchParams();

  for (const [key, part] of Object.entries<unknown>(query)) {
    written.set(key, JSON.stringify(part));
  }

  return Object.fromEntries(
    [...new URLSearchParams(written.toString())].map(
      ([key, text]): [string, unknown] => [key, JSON.parse(text)],
    ),
  );
}

describe("query-link utilities", () => {
  describe(toLevelPage, () => {
    const paged: QueryState = {
      ...NOTHING_OPEN,
      pagination: { page: 4, size: 25 },
    };

    it("takes the query's page at the top", () => {
      expect(toLevelPage(paged, [], 50)).toStrictEqual({
        page: 4,
        query: paged,
        size: 25,
      });
    });

    it("starts an opened heading at page 1 with the query's size", () => {
      const level = toLevelPage(paged, ["color/red"], 50);

      expect(level.page).toBe(1);
      expect(level.query.pagination).toStrictEqual({ page: 1, size: 25 });
    });

    it("reads an opened heading's page from the query, by its path", () => {
      const open = { ...paged, open: { "color/red>shape/round": 3 } };

      expect(toLevelPage(open, ["color/red", "shape/round"], 50).page).toBe(3);
    });

    it.each([[[]], [["color/red"]]])(
      "names the default size at %j when the query names none",
      (path) => {
        const level = toLevelPage(NOTHING_OPEN, path, 10);

        expect(level.size).toBe(10);
        expect(level.query.pagination).toStrictEqual({ page: 1, size: 10 });
      },
    );
  });

  describe(readQuery, () => {
    it("falls back to the defaults for a link that holds nothing valid", () => {
      const query = readQuery(
        {
          display: "mean",
          grouping: 3,
          layout: 5,
          pagination: { page: 0, size: 50 },
        },
        OPTIONS,
      );

      expect(query).toMatchObject({ display: [], layout: "grid" });
      expect(query.grouping).toBeUndefined();
      expect(query.pagination).toBeUndefined();
    });

    it("reads no folded strip from a link", () => {
      expect(readQuery({ folded: ["sort"] }, OPTIONS)).not.toHaveProperty(
        "folded",
      );
    });

    it("keeps a layout it knows and replaces one it does not", () => {
      expect(readQuery({ layout: "rows" }, OPTIONS).layout).toBe("rows");
      expect(readQuery({ layout: "globe" }, OPTIONS).layout).toBe("grid");
    });

    it("drops a selection of the old shape", () => {
      const search = { selecting: { fields: ["weight"], tags: ["prime"] } };

      expect(readQuery(search, OPTIONS).selecting).toBeUndefined();
    });

    it("returns a written query whole, with every kind of rule", () => {
      const text = ["a/b", "c,d", 'say "e"', "ā", " spaced "];
      const query: QueryState = {
        display: ["notes"],
        filtering: {
          rules: [
            { field: "color", negated: true, operator: "IS", values: ["red"] },
            { field: "weight", operator: "BETWEEN", values: ["", "9"] },
            { field: "title", operator: "CONTAINS", values: text },
            { field: "title", operator: "STARTS_WITH", values: text },
            { field: "title", operator: "MATCHES", values: text },
            { field: "title", operator: "MEANS", values: text },
            { field: "title", operator: "SIMILAR_TO", values: text },
            { field: "title", operator: "IS", values: text },
            { field: "color", operator: "IS", values: [] },
            { field: "title", operator: "CONTAINS", values: [] },
          ],
        },
        grouping: { levels: ["color"] },
        layout: "rows",
        open: { "color/red>shape/round": 3 },
        pagination: { page: 2, size: 25 },
        selecting: { attributes: ["weight"], metrics: ["mean"] },
        sorting: { levels: [{ field: "weight", order: "DESCENDING" }] },
        viewing: { view: "by-color" },
      };

      expect(readQuery(writeQuery(query), OPTIONS)).toStrictEqual(query);
    });

    it.each([0.000_000_1, -0.000_000_15, 1e21, -1.5e300, 123_456.789, -4, 0])(
      "reads back the bound written for %d",
      (bound) => {
        const rules: QueryFilterRule[] = [
          {
            field: "weight",
            operator: "BETWEEN",
            values: [String(bound), String(bound)],
          },
        ];

        expect(
          readQuery(writeQuery({ filtering: { rules } }), OPTIONS).filtering,
        ).toStrictEqual({
          rules,
        });
      },
    );

    it.each([
      ["one bound", ["4"]],
      ["three bounds", ["1", "2", "3"]],
      ["text", ["abc", ""]],
      ["a space", [" ", "4"]],
      ["a padded number", [" 4", ""]],
      ["an exponent with no sign", ["1e3", ""]],
      ["hexadecimal", ["0x10", ""]],
      ["infinity", ["Infinity", ""]],
      ["no number", ["NaN", ""]],
      ["a number too large", ["9".repeat(400), ""]],
      ["an exponent too large", ["", "1e+400"]],
    ])("drops a range of %s alone, keeping the rest", (_name, values) => {
      const kept = { field: "color", operator: "IS", values: ["red"] };
      const query = readQuery(
        {
          filtering: {
            rules: [{ field: "weight", operator: "BETWEEN", values }, kept],
          },
          layout: "rows",
        },
        OPTIONS,
      );

      expect(query.filtering).toStrictEqual({ rules: [kept] });
      expect(query.layout).toBe("rows");
    });

    it("keeps the name alternatives share, dropping an empty one", () => {
      const rule = { field: "color", operator: "IS", values: ["red"] };
      const kept = { either: "search", ...rule };

      expect(
        readQuery(
          { filtering: { rules: [kept, { either: "", ...rule }] } },
          OPTIONS,
        ).filtering,
      ).toStrictEqual({ rules: [kept] });
    });

    it("keeps a range of plain decimals, either side open", () => {
      const rules = [
        { field: "weight", operator: "BETWEEN", values: ["-4.50", ""] },
        { field: "weight", operator: "BETWEEN", values: ["", "007"] },
      ];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it.each([
      ["two days", ["2026-01-01", "2026-02-28"]],
      ["a day with no end", ["2028-02-29", ""]],
      ["a day with no start", ["", "2026-12-31"]],
      // A new filter starts so, and the link must not lose it.
      ["both ends open", ["", ""]],
    ])("keeps a range of %s", (_name, values) => {
      const rules = [{ field: "weight", operator: "BETWEEN", values }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it("keeps a number's IS", () => {
      const rules = [{ field: "weight", operator: "IS", values: ["5"] }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toStrictEqual({ rules });
    });

    it.each([
      ["no such day", ["2026-02-30", ""]],
      ["no such leap day", ["", "2026-02-29"]],
      ["a day and a number", ["2026-01-01", "5"]],
      ["a number and a day", ["5", "2026-01-01"]],
      ["a day with a time", ["2026-01-01T00:00", ""]],
      ["a short month", ["2026-1-01", ""]],
    ])("drops a range of %s", (_name, values) => {
      const rules = [{ field: "weight", operator: "BETWEEN", values }];

      expect(
        readQuery({ filtering: { rules } }, OPTIONS).filtering,
      ).toBeUndefined();
    });

    it.each(["EQ", "NOT_BETWEEN"])(
      "drops a %s rule, which the API is never sent",
      (operator) => {
        const rules = [{ field: "hour", operator, values: ["1", "2"] }];

        expect(
          readQuery({ filtering: { rules } }, OPTIONS).filtering,
        ).toBeUndefined();
      },
    );

    it("drops the filters of a link with no valid rule", () => {
      const query = readQuery(
        { filtering: { rules: [{ field: "weight", start: 1 }] } },
        OPTIONS,
      );

      expect(query.filtering).toBeUndefined();
    });

    it("keeps the latest sort of each slug and of each exclusive set", () => {
      const query = readQuery(
        {
          sorting: {
            levels: [
              { field: "weight", order: "ASCENDING" },
              { field: "count", order: "ASCENDING" },
              { field: "title", order: "DESCENDING" },
              { field: "count", order: "DESCENDING" },
            ],
          },
        },
        { ...OPTIONS, exclusiveSorts: [["weight", "title"]] },
      );

      expect(query.sorting?.levels).toStrictEqual([
        { field: "title", order: "DESCENDING" },
        { field: "count", order: "DESCENDING" },
      ]);
    });

    it("keeps different sorts that no set holds", () => {
      const levels = [
        { field: "weight", order: "ASCENDING" },
        { field: "title", order: "ASCENDING" },
      ];

      expect(
        readQuery({ sorting: { levels } }, OPTIONS).sorting?.levels,
      ).toStrictEqual(levels);
    });

    it("keeps the first open paths of a link over the budget", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const query = readQuery(
        { open: Object.fromEntries(keys.map((key) => [key, 1])) },
        OPTIONS,
      );
      const kept = Object.keys(query.open ?? {});

      expect(kept.length).toBeLessThan(500);
      expect(kept).toStrictEqual(keys.slice(0, kept.length));
    });
  });

  describe("any, all-of and number filters", () => {
    it.each(["GREATER_THAN", "AT_LEAST", "LESS_THAN", "AT_MOST"])(
      "drops a %s rule not holding exactly one finite number",
      (operator) => {
        const kept = { field: "color", operator: "ANY", values: [] };

        for (const values of [
          [],
          [""],
          ["1", "2"],
          ["large"],
          [" 4"],
          ["Infinity"],
          ["1e+400"],
        ]) {
          const rules = [{ field: "size", operator, values }, kept];

          expect(
            readQuery({ filtering: { rules } }, OPTIONS).filtering,
          ).toStrictEqual({
            rules: [kept],
          });
        }
      },
    );

    it("does not score alternatives for being alternatives", () => {
      const either = { either: "one", field: "color", values: [] };

      expect(
        hasScoredRule({
          ...NOTHING_OPEN,
          filtering: {
            rules: [
              { ...either, operator: "ANY" },
              { ...either, operator: "ANY" },
            ],
          },
        }),
      ).toBe(false);
    });
  });

  describe(fitOpen, () => {
    it("keeps the first paths that fit, counting any page", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const { open = {} } = fitOpen({
        ...NOTHING_OPEN,
        open: Object.fromEntries(keys.map((key) => [key, 1])),
      });
      const kept = Object.keys(open);
      const paged = Object.fromEntries(kept.map((key) => [key, 999_999]));

      expect(kept).toStrictEqual(keys.slice(0, kept.length));
      expect(kept.length).toBeGreaterThan(100);
      expect(
        new URLSearchParams({ open: JSON.stringify(paged) }).toString().length,
      ).toBeLessThanOrEqual(6000);
    });

    it("leaves a query that fits as it was", () => {
      const state = { ...NOTHING_OPEN, open: { "a/1": 2 } };

      expect(fitOpen(state)).toBe(state);
      expect(fitOpen(NOTHING_OPEN)).toBe(NOTHING_OPEN);
    });
  });
});
