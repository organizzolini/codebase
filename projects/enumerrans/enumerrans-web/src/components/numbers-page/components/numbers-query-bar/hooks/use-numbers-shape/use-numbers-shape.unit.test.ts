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

const {
  toLinked,
  toShown: toShownWith,
  toUnknownError: toUnknownErrorWith,
  toViewed,
} = renderHook(() => useNumbersShape()).result.current;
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

/** A link that names nothing. */
const LINK: QueryState = { display: [], layout: "list" };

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
      toLinked: expect.any(Function) as unknown,
      toShown: expect.any(Function) as unknown,
      toUnknownError: expect.any(Function) as unknown,
      toViewed: expect.any(Function) as unknown,
    });
  });

  it("counts a root's attributes, and a step alone, in the depth", () => {
    const value = { display: [], layout: "list" };
    const toDepth = (facets: string[]): number =>
      toShown(CATALOG, { ...value, grouping: { facets } }).depth;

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
    it("selects the default where neither the link nor its view selects", () => {
      const toSelecting = (view?: string): QueryState["selecting"] =>
        toShown(CATALOG, {
          ...LINK,
          ...(view !== undefined && { viewing: { view } }),
        }).shown.selecting;

      expect(toSelecting()).toStrictEqual(CATALOG.defaultSelecting);
      expect(toSelecting("by-parity")).toStrictEqual(CATALOG.defaultSelecting);
      expect(toSelecting("digit-sums")).toStrictEqual({
        attributes: ["digit-sum"],
      });
    });
  });

  describe("toViewed", () => {
    it.each(CATALOG.views.map((view) => [view.slug, view.query] as const))(
      "fills in all that %s sets",
      (view, query) => {
        const value = { ...LINK, viewing: { view } };

        expect(toViewed(CATALOG.views, value)).toStrictEqual({
          ...value,
          ...query,
        });
      },
    );

    it("keeps the link's own grouping and sort, a removed one too", () => {
      const value: QueryState = {
        ...LINK,
        grouping: { facets: ["size"] },
        sorting: { facets: [] },
        viewing: { view: "biggest-first" },
      };

      expect(toViewed(CATALOG.views, value)).toStrictEqual(value);
    });

    it("leaves a link naming no view, or one unknown, as it was", () => {
      const unknown = { ...LINK, viewing: { view: "gone" } };

      expect(toViewed(CATALOG.views, LINK)).toStrictEqual(LINK);
      expect(toViewed(CATALOG.views, unknown)).toStrictEqual(unknown);
    });
  });

  describe("toLinked", () => {
    it.each(CATALOG.views.map(({ slug }) => slug))(
      "keeps only the name of %s while it is shown",
      (view) => {
        const value = { ...LINK, viewing: { view } };

        expect(
          toLinked(CATALOG.views, toViewed(CATALOG.views, value), view),
        ).toStrictEqual(value);
      },
    );

    it("keeps a selection its view leaves to the reader", () => {
      const value: QueryState = {
        ...LINK,
        selecting: { attributes: ["digit-sum"] },
        viewing: { view: "by-parity" },
      };

      expect(
        toLinked(CATALOG.views, toViewed(CATALOG.views, value), "by-parity"),
      ).toStrictEqual(value);
    });

    it("keeps all a view set but its name once it is changed", () => {
      const grouping = { facets: ["size"] };

      expect(
        toLinked(
          CATALOG.views,
          { ...LINK, grouping, viewing: { view: "weird-numbers" } },
          undefined,
        ),
      ).toStrictEqual({ ...LINK, grouping });
    });

    it("leaves a link naming no view, or one unknown, as it was", () => {
      const unknown = { ...LINK, viewing: { view: "gone" } };

      expect(toLinked(CATALOG.views, LINK, undefined)).toStrictEqual(LINK);
      expect(toLinked(CATALOG.views, unknown, "gone")).toStrictEqual(unknown);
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
