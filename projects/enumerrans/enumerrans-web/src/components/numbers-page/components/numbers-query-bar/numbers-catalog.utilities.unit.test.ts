import { describe, expect, it } from "vitest";

import { toRow } from "../../../../../testing/api/tag-graph";

import { toQueryCatalog } from "./numbers-catalog.utilities";

/** The slugs of some options, in order. */
function toSlugs(options: readonly { slug: string }[]): string[] {
  return options.map(({ slug }) => slug);
}

describe("numbers-catalog utilities", () => {
  describe(toQueryCatalog, () => {
    const api = {
      attributes: [],
      limits: {
        filterNodes: 256,
        groupingFacets: 8,
        selectingAttributes: 128,
        sortingFacets: 8,
      },
      metrics: [],
    };

    it("carries the API's limits and the site's own views", () => {
      const catalog = toQueryCatalog(api);

      expect(catalog.limits).toStrictEqual(api.limits);
      expect(toSlugs(catalog.views)).toStrictEqual([
        "census",
        "perfect-family",
        "divisor-rich-numbers",
        "friendly-and-solitary",
        "aliquot-fates",
        "loops-and-pairs",
        "quasi-aliquot-fates",
        "untouchable-numbers",
      ]);
    });

    it("selects by default the attributes the API marks, in its order", () => {
      const marked = { isSelectingDefault: true };
      const catalog = toQueryCatalog({
        ...api,
        attributes: [
          toRow("b", "B", marked),
          toRow("c", "C"),
          toRow("a", "A", marked),
        ],
      });

      expect(catalog.defaultSelecting).toStrictEqual({
        attributes: ["b", "a"],
      });
    });

    it("passes each attribute on as it is, its OEIS sequences as links", () => {
      const rows = [
        toRow("number", "Number"),
        toRow("ds", "Digit sum", {
          isSortable: true,
          oeis: ["A007953"],
          parents: [{ order: 1, slug: "number" }],
          valueType: "NUMBER",
        }),
      ];
      const catalog = toQueryCatalog({
        ...api,
        attributes: rows,
        metrics: [{ name: "Mean", note: "", slug: "mean" }],
      });

      expect(catalog.attributes).toStrictEqual(
        rows.map(({ oeis, ...row }) => ({
          ...row,
          links: oeis.map((id) => ({
            href: `https://oeis.org/${id}`,
            label: id,
          })),
        })),
      );
      expect(catalog.exclusiveSorts).toStrictEqual([["value", "ds"]]);
      expect(catalog.sorts?.map((sort) => sort.slug)).toStrictEqual([
        "count",
        "value",
      ]);
      expect(catalog.displays).toStrictEqual([]);
      expect(catalog.metrics?.map((metric) => metric.name)).toStrictEqual([
        "Mean",
      ]);
      expect(catalog.layouts.map((layout) => layout.slug)).toStrictEqual([
        "list",
        "grid",
        "table",
      ]);
    });
  });
});
