import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import { toRow } from "../../../../../testing/api/tag-graph";
import { CATALOG } from "../../../../../testing/numbers-catalog";

import {
  toColumns,
  toQueryCatalog,
  toQueryDefaults,
  toShown,
  toTableColumns,
  toUnknownError,
} from "./numbers-catalog.utilities";

import type { NumbersCatalog } from "../../numbers-page.types";

const EMPTY: NumbersCatalog = {
  attributes: [],
  defaultSelecting: { attributes: ["ds", "mean"] },
  displays: [],
  layouts: [],
  tags: [],
  views: [],
};

/** The slugs of some options, in order. */
function toSlugs(options: readonly { slug: string }[]): string[] {
  return options.map(({ slug }) => slug);
}

describe("numbers-catalog utilities", () => {
  it("takes a view's own selection over the default", () => {
    const selecting = { attributes: ["ds"] };
    const catalog = {
      ...EMPTY,
      views: [{ grouping: ["p"], name: "V", selecting, slug: "v" }],
    };
    const value = { display: [], layout: "list" };

    expect(
      toQueryDefaults(catalog, { ...value, viewing: { view: "v" } }),
    ).toStrictEqual({
      depth: 1,
      selecting,
      sorting: undefined,
    });
    expect(toQueryDefaults(catalog, value).selecting).toStrictEqual(
      EMPTY.defaultSelecting,
    );
  });

  it("counts a root's attributes, and a step alone, in the depth", () => {
    const value = { display: [], layout: "list" };
    const toDepth = (levels: string[]): number =>
      toQueryDefaults(CATALOG, { ...value, grouping: { levels } }).depth;

    expect(toDepth(["perfection"])).toBe(2);
    expect(toDepth(["perfection", "parity"])).toBe(3);
    expect(toDepth(["perfection-type", "perfection"])).toBe(2);
  });

  describe(toQueryCatalog, () => {
    const api = {
      attributes: [],
      limits: {
        filterNodes: 64,
        groupingFilters: 8,
        groupingLevels: 8,
        selectingAttributes: 128,
        sortingLevels: 8,
      },
      metrics: [],
    };

    it("carries the API's limits and the site's own views", () => {
      const catalog = toQueryCatalog(api);

      expect(catalog.limits).toStrictEqual(api.limits);
      expect(toSlugs(catalog.views)).toStrictEqual([
        "perfect-family",
        "aliquot-fates",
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
        "table",
      ]);
    });
  });

  describe(toColumns, () => {
    it("splits a selection by the catalog's tags, an attribute too", () => {
      expect(
        toColumns(CATALOG, {
          attributes: ["weird", "gone", "digit-sum", "abundance"],
        }),
      ).toStrictEqual({
        fields: ["gone", "digit-sum"],
        tags: ["weird", "abundance"],
      });
    });
  });

  describe(toShown, () => {
    it("fills the defaults in where the reader chose nothing", () => {
      const sorting = {
        levels: [{ field: "count", order: "DESCENDING" as const }],
      };
      const views = [{ grouping: [], name: "V", slug: "v", sorting }];
      const value = { display: [], layout: "list", viewing: { view: "v" } };

      expect(toShown({ ...EMPTY, views }, value).shown).toStrictEqual({
        ...value,
        selecting: EMPTY.defaultSelecting,
        sorting,
      });
    });
  });

  describe(toTableColumns, () => {
    const catalog = { ...EMPTY, attributes: [toRow("sum", "Sum")] };

    it("heads the number, each field, and any tags once", () => {
      expect(
        toTableColumns(catalog, {
          fields: ["sum", "gone"],
          tags: ["prime", "odd"],
        }).map(({ name }) => name),
      ).toStrictEqual(["Number", "Sum", "gone", "Tags"]);
    });

    it("heads no tags when none are selected", () => {
      expect(toTableColumns(catalog, { fields: [], tags: [] })).toStrictEqual([
        { name: "Number", slug: "number" },
      ]);
    });
  });

  describe(toUnknownError, () => {
    it.each([
      [{ selecting: { attributes: ["weird", "digit-sum"] } }],
      [
        {
          filtering: {
            rules: [
              {
                field: "abundant-type",
                operator: "IS" as const,
                values: ["weird"],
              },
              {
                field: "perfection-type",
                operator: "IS" as const,
                values: ["near-misses"],
              },
            ],
          },
        },
      ],
    ])("knows what the menus offer: %j", (state) => {
      expect(
        toUnknownError(CATALOG, { display: [], layout: "list", ...state }),
      ).toBeUndefined();
    });

    it("does not let a link select an attribute, only the values it lists", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          layout: "list",
          selecting: { attributes: ["weird", "abundance"] },
        }),
      ).toStrictEqual(
        new ApiError("No field is named abundance.", "NOT_FOUND"),
      );
    });

    it("names a view the site has no link for, and knows its own", () => {
      const toError = (view: string): ApiError | undefined =>
        toUnknownError(CATALOG, {
          display: [],
          layout: "list",
          viewing: { view },
        });

      expect(toError("gone")).toStrictEqual(
        new ApiError("No view is named gone.", "NOT_FOUND"),
      );
      expect(toError("by-parity")).toBeUndefined();
    });

    it("does not know a removed group", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          grouping: { levels: ["number-tens"] },
          layout: "list",
        }),
      ).toStrictEqual(
        new ApiError("No group is named number-tens.", "NOT_FOUND"),
      );
    });

    it("does not know a value as a condition's field", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          filtering: {
            rules: [{ field: "abundant", operator: "IS", values: ["weird"] }],
          },
          layout: "list",
        }),
      ).toStrictEqual(new ApiError("No group is named abundant.", "NOT_FOUND"));
    });

    it("answers for an unknown slug as the API does, and not for a known one", () => {
      const catalog = { ...EMPTY, metrics: [{ name: "Mean", slug: "mean" }] };
      const find = (metric: string): ApiError | undefined =>
        toUnknownError(catalog, {
          display: [],
          layout: "list",
          selecting: { attributes: [], metrics: [metric] },
        });

      expect(find("gone")).toStrictEqual(
        new ApiError("No metric is named gone.", "NOT_FOUND"),
      );
      expect(find("mean")).toBeUndefined();
    });

    it("names a relevance sort unknown, as nothing here scores a match", () => {
      expect(
        toUnknownError(EMPTY, {
          display: [],
          layout: "list",
          sorting: {
            levels: [{ field: "relevance", order: "DESCENDING" }],
          },
        }),
      ).toStrictEqual(
        new ApiError("No field is named relevance.", "NOT_FOUND"),
      );
    });
  });
});
