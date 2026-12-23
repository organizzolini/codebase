import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";
import { ApiError } from "../../numbers-page.constants";

import {
  toColumns,
  toMenuCatalog,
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
  displays: [],
  filterable: [],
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
    expect(toQueryDefaults(catalog, value).selecting.attributes).toStrictEqual([
      "divisor-count",
      "divisor-sum",
      "aliquot-sum",
    ]);
  });

  describe(toQueryCatalog, () => {
    const empty = {
      attributes: [],
      fields: [],
      groups: [],
      metrics: [],
      tags: [],
      views: [],
    };
    const attribute = {
      isDiscrete: false,
      isNumeric: false,
      note: "",
    };

    it("carries what a view selects, and nothing for one that selects none", () => {
      const selecting = { attributes: ["ds", "prime"] };
      const view = { grouping: ["p"], name: "V", note: "", slug: "v" };
      const catalog = toQueryCatalog({
        ...empty,
        views: [
          { ...view, selecting, sorting: null },
          { ...view, selecting: null, slug: "w", sorting: null },
        ],
      });

      expect(catalog.views.map((found) => found.selecting)).toStrictEqual([
        selecting,
        undefined,
      ]);
    });

    it("links the OEIS sequences and leaves out an empty note", () => {
      const catalog = toQueryCatalog({
        ...empty,
        attributes: [
          {
            ...attribute,
            isNumeric: true,
            name: "Digit sum",
            slug: "ds",
            strips: ["FILTER", "SELECT", "SORT"],
          },
        ],
        fields: [
          { name: "Digit sum", note: "", oeis: ["A007953"], slug: "ds" },
        ],
        metrics: [{ name: "Mean", note: "", slug: "mean" }],
      });

      expect(catalog.attributes).toStrictEqual([
        {
          continuous: { kind: "number" },
          links: [{ href: "https://oeis.org/A007953", label: "A007953" }],
          name: "Digit sum",
          note: undefined,
          select: { heading: "Fields" },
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

    it("keeps the API's order, and nests each tag beneath its branches", () => {
      expect(toSlugs(CATALOG.attributes.slice(-5))).toStrictEqual([
        "parity",
        "size",
        "digit-sum",
        "divisor-count",
        "repetend-length",
      ]);
      expect(find("exact-ratio").parents).toStrictEqual(["perfection"]);
      expect(find("perfect").parents).toStrictEqual([
        "abundance",
        "in-a-loop",
        "multi-perfect",
      ]);
      expect(find("abundance")).toMatchObject({
        category: "Aliquot",
        parents: [],
        select: { heading: "Tags" },
      });
      expect(find("quasi-abundance").category).toBe("Quasi aliquot");
      expect(find("parity")).toMatchObject({
        category: "Values in ranges",
        discrete: {},
      });
    });

    it("lists in Filter only the branches under no other tag but a heading", () => {
      expect(
        toSlugs(
          CATALOG.attributes.filter(({ strips }) => strips.includes("filter")),
        ),
      ).toStrictEqual([
        "primality",
        "perfection",
        "abundance",
        "aliquot-fate",
        "quasi-abundance",
        "parity",
        "size",
        "digit-sum",
        "divisor-count",
        "repetend-length",
      ]);
    });

    it("gives a branch its whole tree of options, once per parent", () => {
      const abundance = find("abundance").discrete?.options ?? [];

      expect(toSlugs(abundance)).toStrictEqual([
        "perfect",
        "deficient",
        "abundant",
      ]);
      expect(toSlugs(abundance[2]?.children ?? [])).toStrictEqual([
        "primitive-abundant",
        "weird",
      ]);
      expect(abundance[2]?.children?.[1]?.links?.[0]?.label).toBe("A006037");
      expect(find("quasi-abundance").discrete?.options).toContainEqual(
        expect.objectContaining({
          disabled: true,
          note: "No number is known to be one.",
          slug: "quasi-perfect",
        }),
      );
      // A branch that cannot be filtered by only opens.
      expect(find("aliquot").discrete?.options?.[0]).toMatchObject({
        folder: true,
        slug: "abundance",
      });
    });
  });

  describe("a branch's Other", () => {
    const toOther = (slug: string): unknown =>
      find(slug).discrete?.options?.at(-1);

    it("comes last where the branch can be filtered by, picked alone", () => {
      for (const slug of ["perfection", "exact-ratio", "abundant"]) {
        expect(toOther(slug)).toStrictEqual({
          name: "Other",
          note: "Fits none of the tags below.",
          slug: "other",
          solo: true,
        });
      }
    });

    it("is left off a branch that cannot, and off one inside a tree", () => {
      expect(toOther("primality")).toMatchObject({ slug: "composite" });
      expect(
        toSlugs(find("perfection").discrete?.options?.[0]?.children ?? []),
      ).toStrictEqual(["multi-perfect"]);
    });
  });

  describe(toColumns, () => {
    it("splits a selection by the catalog's tags, an end tag too", () => {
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

  describe(toMenuCatalog, () => {
    it("offers Select the tags the query selects, and no others", () => {
      const catalog = toMenuCatalog(CATALOG, {
        attributes: ["weird", "digit-sum", "parity"],
      });
      const offered = catalog.attributes.filter(({ strips }) =>
        strips.includes("select"),
      );

      expect(toSlugs(offered)).toContain("weird");
      expect(toSlugs(offered)).not.toContain("deficient");
      expect(toSlugs(offered)).not.toContain("parity");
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
        selecting: {
          attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
        },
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
      [{ selecting: { attributes: ["weird", "prime"] } }],
      [
        {
          filtering: {
            rules: [
              { field: "exact-ratio", operator: "IS" as const, values: ["x"] },
              { field: "aliquot", operator: "IS" as const, values: ["x"] },
            ],
          },
        },
      ],
    ])("knows the tags the menus do not list: %j", (state) => {
      expect(
        toUnknownError(CATALOG, { display: [], layout: "list", ...state }),
      ).toBeUndefined();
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
