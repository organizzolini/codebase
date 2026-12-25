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
import type { QueryAttribute } from "@codebase/presentation";

const EMPTY: NumbersCatalog = {
  attributes: [],
  defaultSelecting: { attributes: ["ds", "mean"] },
  displays: [],
  layouts: [],
  tags: [],
  views: [],
};

/** The fixture catalog's attribute of a slug. */
function find(slug: string): QueryAttribute {
  const found = CATALOG.attributes.find((attribute) => attribute.slug === slug);

  if (found === undefined) throw new Error(`No attribute is ${slug}.`);

  return found;
}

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
    ).toStrictEqual({ depth: 1, selecting, sorting: undefined });
    expect(toQueryDefaults(catalog, value).selecting).toStrictEqual(
      EMPTY.defaultSelecting,
    );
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

    it("links the OEIS sequences and leaves out an empty note", () => {
      const catalog = toQueryCatalog({
        ...api,
        attributes: [
          toRow("number", "Number"),
          toRow("ds", "Digit sum", {
            isFilterable: true,
            isSelectable: true,
            isSortable: true,
            oeis: ["A007953"],
            parents: [{ order: 1, slug: "number" }],
            valueType: "NUMBER",
          }),
        ],
        metrics: [{ name: "Mean", note: "", slug: "mean" }],
      });

      expect(catalog.attributes).toStrictEqual([
        {
          category: "Number",
          continuous: { kind: "number" },
          links: [{ href: "https://oeis.org/A007953", label: "A007953" }],
          name: "Digit sum",
          note: undefined,
          slug: "ds",
          strips: ["filter", "select", "sort"],
        },
      ]);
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

    it("counts each value's numbers, greying a value with none", () => {
      const parents = [{ order: 1, slug: "a" }];
      const catalog = toQueryCatalog({
        ...api,
        attributes: [
          toRow("one", "One", { count: 1, parents }),
          toRow("none", "None", {
            count: 0,
            isDisabled: true,
            note: "Unknown.",
            parents,
          }),
          toRow("many", "Many", { count: 1_234_567, parents }),
        ],
      });

      expect(
        catalog.attributes.map(({ disabled, note }) => [note, disabled]),
      ).toStrictEqual([
        ["1 number", undefined],
        ["0 numbers. Unknown.", true],
        ["1,234,567 numbers", undefined],
      ]);
    });

    it("puts each attribute and grouping step under its root's name", () => {
      expect(toSlugs(CATALOG.attributes.slice(-7))).toStrictEqual([
        "digit-sum",
        "parity",
        "size",
        "divisor-count",
        "divisor-sum",
        "aliquot-sum",
        "repetend-length",
      ]);
      expect(find("abundance")).toMatchObject({
        category: "Aliquot",
        picksLeaves: true,
      });
      expect(find("quasi-abundance").category).toBe("Quasi aliquot");
      expect(find("parity")).toMatchObject({
        category: "Number",
        discrete: {
          options: [
            { name: "even", slug: "even" },
            { name: "odd", slug: "odd" },
          ],
        },
        strips: ["filter", "group"],
      });
    });

    it("lists a value beneath each attribute that lists it", () => {
      expect(find("perfect").parents).toStrictEqual([
        "exact-ratio-type",
        "abundance",
        "loop-type",
      ]);
      expect(find("perfect").strips).toStrictEqual(["select"]);
    });

    it("draws each strip's attributes, and no root", () => {
      const inStrip = (strip: string): string[] =>
        toSlugs(
          CATALOG.attributes.filter(({ strips }) =>
            (strips as readonly string[]).includes(strip),
          ),
        );
      const listed = [
        "primality",
        "prime-type",
        "perfection-type",
        "exact-ratio-type",
        "abundance",
        "abundant-type",
        "loop-type",
        "quasi-abundance",
      ];
      const rest = [
        "divisor-count",
        "divisor-sum",
        "aliquot-sum",
        "repetend-length",
      ];
      const fields = ["digit-sum", ...rest];

      expect(inStrip("filter")).toStrictEqual([
        ...listed,
        "digit-sum",
        "parity",
        "size",
        ...rest,
      ]);
      expect(inStrip("group")).toStrictEqual([...listed, "parity", "size"]);
      expect(inStrip("sort")).toStrictEqual([
        "abundance",
        "quasi-abundance",
        ...fields,
      ]);
      expect(toSlugs(CATALOG.attributes)).not.toContain("aliquot");
    });

    it("gives an attribute its values in its own order, then Other", () => {
      const options = find("abundance").discrete?.options ?? [];

      expect(toSlugs(options)).toStrictEqual([
        "deficient",
        "perfect",
        "abundant",
        "other",
      ]);
      expect(options.at(-1)).toStrictEqual({
        name: "Other",
        note: "Holds none of these values.",
        slug: "other",
        solo: true,
      });
      expect(
        find("abundant-type").discrete?.options?.[1]?.links?.[0]?.label,
      ).toBe("A006037");
      expect(find("quasi-abundance").discrete?.options).toContainEqual(
        expect.objectContaining({
          disabled: true,
          note: "0 numbers. No number is known to be one.",
          slug: "quasi-perfect",
        }),
      );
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
    const catalog = {
      ...EMPTY,
      attributes: [{ name: "Sum", slug: "sum", strips: [] }],
    };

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
                values: ["other"],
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

    it("does not know a value as a condition's field", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          filtering: {
            rules: [{ field: "abundant", operator: "IS", values: ["weird"] }],
          },
          layout: "list",
        }),
      ).toBeDefined();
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
