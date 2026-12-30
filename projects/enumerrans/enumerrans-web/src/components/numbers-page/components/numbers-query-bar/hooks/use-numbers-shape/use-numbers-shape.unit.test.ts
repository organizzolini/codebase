import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ApiError,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";

import { toRow } from "../../../../../../../testing/api/tag-graph";
import { CATALOG } from "../../../../../../../testing/numbers-catalog";

import { useNumbersShape } from "./use-numbers-shape";

import type { NumbersCatalog } from "../../../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";

const { toShown: toShownWith, toUnknownError: toUnknownErrorWith } = renderHook(
  () => useNumbersShape(),
).result.current;
const { nameOf } = renderHook(() => useQueryCatalog()).result.current;

const toShown = (
  catalog: NumbersCatalog,
  value: QueryState,
): ReturnType<typeof toShownWith> => toShownWith(catalog, value, nameOf);
const { findUnknownSlug } = renderHook(() => useQuerySlices()).result.current;

const toUnknownError = (
  catalog: NumbersCatalog,
  value: QueryState,
): ApiError | undefined => toUnknownErrorWith(catalog, value, findUnknownSlug);

const toQueryDefaults = (
  catalog: NumbersCatalog,
  value: QueryState,
): ReturnType<typeof toShownWith>["defaults"] =>
  toShown(catalog, value).defaults;

/** The columns of a selection, and what heads them. */
const toSelected = (
  catalog: NumbersCatalog,
  attributes: readonly string[],
): ReturnType<typeof toShownWith> =>
  toShown(catalog, {
    display: [],
    layout: "list",
    selecting: { attributes },
  });

const EMPTY: NumbersCatalog = {
  attributes: [],
  defaultSelecting: { attributes: ["ds", "mean"] },
  displays: [],
  layouts: [],
  tags: [],
  views: [],
};

describe(useNumbersShape, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNumbersShape());

    expect(result.current).toStrictEqual({
      toShown: expect.any(Function) as unknown,
      toUnknownError: expect.any(Function) as unknown,
    });
  });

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
    const toDepth = (facets: string[]): number =>
      toQueryDefaults(CATALOG, { ...value, grouping: { facets } }).depth;

    expect(toDepth(["perfection"])).toBe(2);
    expect(toDepth(["perfection", "parity"])).toBe(3);
    expect(toDepth(["perfection-type", "perfection"])).toBe(2);
  });

  describe("toColumns", () => {
    it("splits a selection by the catalog's tags, an attribute too", () => {
      expect(
        toSelected(CATALOG, ["weird", "gone", "digit-sum", "abundance"])
          .columns,
      ).toStrictEqual({
        fields: ["gone", "digit-sum"],
        tags: ["weird", "abundance"],
      });
    });
  });

  describe("toShown", () => {
    it("fills the defaults in where the reader chose nothing", () => {
      const sorting = {
        facets: [{ field: "count", order: "DESCENDING" as const }],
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

  describe("toTableColumns", () => {
    const catalog = { ...EMPTY, attributes: [toRow("sum", "Sum")] };

    it("heads the number, each field, and any tags once", () => {
      expect(
        toSelected({ ...catalog, tags: ["prime", "odd"] }, [
          "sum",
          "gone",
          "prime",
          "odd",
        ]).headers.map(({ name }) => name),
      ).toStrictEqual(["Number", "Sum", "gone", "Tags"]);
    });

    it("heads no tags when none are selected", () => {
      expect(toSelected(catalog, []).headers).toStrictEqual([
        { name: "Number", slug: "number" },
      ]);
    });
  });

  describe("toUnknownError", () => {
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
          grouping: { facets: ["number-tens"] },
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
            facets: [{ field: "relevance", order: "DESCENDING" }],
          },
        }),
      ).toStrictEqual(
        new ApiError("No field is named relevance.", "NOT_FOUND"),
      );
    });
  });
});
