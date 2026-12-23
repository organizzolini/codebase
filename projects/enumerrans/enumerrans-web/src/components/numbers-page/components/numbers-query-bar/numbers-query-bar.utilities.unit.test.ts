import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";

import {
  fromStripQuery,
  toStripCatalog,
  toStripQuery,
} from "./numbers-query-bar.utilities";

import type { NumbersState } from "../../numbers-page.types";

/** A field and a tag named alike. */
const STATE: NumbersState = {
  display: [],
  layout: "list",
  selecting: {
    fields: ["prime", "digit-sum"],
    metrics: ["mean"],
    tags: ["prime"],
  },
};

describe("numbers-query-bar.utilities", () => {
  describe(toStripQuery, () => {
    it("lists the fields, then the tags, then the metrics, told apart", () => {
      expect(toStripQuery(STATE).selecting).toStrictEqual([
        "field:prime",
        "field:digit-sum",
        "tag:prime",
        "metric:mean",
      ]);
    });

    it("names no selection where the query names none, and none for empty lists", () => {
      const bare: NumbersState = { display: [], layout: "list" };

      expect(toStripQuery(bare)).toStrictEqual(bare);
      expect(
        toStripQuery({ ...bare, selecting: { fields: [], tags: [] } })
          .selecting,
      ).toStrictEqual([]);
    });
  });

  describe(fromStripQuery, () => {
    const strip = toStripQuery(STATE);

    it("splits a changed selection back into the three lists", () => {
      const next = fromStripQuery(
        { ...strip, selecting: ["tag:even", "field:prime", "tag:prime"] },
        strip,
        STATE,
      );

      expect(next.selecting).toStrictEqual({
        fields: ["prime"],
        tags: ["even", "prime"],
      });
    });

    it("keeps the metrics last", () => {
      const next = fromStripQuery(
        { ...strip, selecting: ["metric:mean"] },
        strip,
        STATE,
      );

      expect(Object.entries(next.selecting ?? {})).toStrictEqual([
        ["fields", []],
        ["tags", []],
        ["metrics", ["mean"]],
      ]);
    });

    it("hands an untouched selection back as it was, and none as none", () => {
      expect(
        fromStripQuery({ ...strip, display: ["compact"] }, strip, STATE)
          .selecting,
      ).toBe(STATE.selecting);

      const bare: NumbersState = { display: [], layout: "list" };

      expect(
        fromStripQuery(toStripQuery(bare), toStripQuery(bare), bare),
      ).not.toHaveProperty("selecting");
    });
  });

  describe("a grouping", () => {
    /** An existing link's: two levels narrowed in turn, one whole. */
    const grouped: NumbersState = {
      display: [],
      grouping: {
        filters: ["parity/even", "size/big", "parity/odd"],
        levels: ["parity", "primes", "size"],
      },
      layout: "list",
      open: { even: 2 },
    };
    const strip = toStripQuery(grouped);
    const change = (
      levels: string[][],
      state = grouped,
    ): NumbersState["grouping"] =>
      fromStripQuery(
        { ...toStripQuery(state), grouping: { levels } },
        toStripQuery(state),
        state,
      ).grouping;

    it("lists each level's filters, else its group", () => {
      expect(strip.grouping).toStrictEqual({
        levels: [["parity/even", "parity/odd"], ["primes"], ["size/big"]],
      });
    });

    it("leaves an untouched one as it was, key for key", () => {
      const next = fromStripQuery(
        { ...strip, display: ["compact"] },
        strip,
        grouped,
      );

      expect(next.grouping).toBe(grouped.grouping);
      expect(JSON.stringify(next)).toBe(
        JSON.stringify({ ...grouped, display: ["compact"] }),
      );
    });

    it("keeps the filters' order as levels move, adding new ones last", () => {
      expect(
        change([["size/big"], ["parity/even", "parity/odd"], ["primes/two"]]),
      ).toStrictEqual({
        filters: ["parity/even", "size/big", "parity/odd", "primes/two"],
        levels: ["size", "parity", "primes"],
      });
    });

    it("writes no filters where none narrow, and nothing without levels", () => {
      expect(change([["parity"], ["primes"]])).toStrictEqual({
        levels: ["parity", "primes"],
      });
      expect(
        fromStripQuery({ display: [], layout: "list" }, strip, grouped),
      ).not.toHaveProperty("grouping");
    });
  });

  describe(toStripCatalog, () => {
    it("leads each group's filters in a level with the group", () => {
      expect(
        toStripCatalog(CATALOG).groups.map(({ levelPrefix }) => levelPrefix),
      ).toStrictEqual(CATALOG.groups.map(({ slug }) => `${slug}/`));
    });

    it("draws Fields, Tags and Metrics, the last only when there are any", () => {
      const labels = (catalog: typeof CATALOG): unknown =>
        toStripCatalog(catalog).selects?.map(({ name }) => name);

      expect(
        labels({ ...CATALOG, metrics: [{ name: "Mean", slug: "mean" }] }),
      ).toStrictEqual(["Fields", "Tags", "Metrics"]);
      expect(labels({ ...CATALOG, metrics: [] })).toStrictEqual([
        "Fields",
        "Tags",
      ]);
    });

    it("moves a pick within its list, and names an unknown one by its slug", () => {
      const { describeSelect, selectRun } = toStripCatalog(CATALOG);

      expect(selectRun?.("field:prime")).not.toBe(selectRun?.("tag:prime"));
      expect(describeSelect?.("tag:gone")).toStrictEqual({ name: "gone" });
    });
  });
});
