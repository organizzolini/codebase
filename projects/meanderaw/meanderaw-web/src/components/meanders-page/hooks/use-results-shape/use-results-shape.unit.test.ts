import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ApiError,
  useQueryCatalog,
  useQuerySlices,
} from "@codebase/presentation";

import {
  API_ATTRIBUTES,
  toApiAttribute,
} from "../../../../../testing/meanderaw-attributes";
import { toQueryCatalog } from "../../meanders-page.utilities";
import { useMeandersViews } from "../use-meanders-views/use-meanders-views";

import { useResultsShape } from "./use-results-shape";

import type { MeandersCatalog } from "../../meanders-page.types";
import type { QueryState } from "@codebase/presentation";

const { toResultsShape, toUnknownError: toUnknownErrorWith } = renderHook(() =>
  useResultsShape(),
).result.current;
const { toViews } = renderHook(() => useMeandersViews()).result.current;
const { findUnknownSlug } = renderHook(() => useQuerySlices()).result.current;

const toUnknownError = (
  catalog: MeandersCatalog,
  value: QueryState,
): ApiError | undefined =>
  toUnknownErrorWith(
    { ...catalog, views: toViews(catalog, value) },
    value,
    findUnknownSlug,
  );

const CATALOG = toQueryCatalog(API_ATTRIBUTES);

const { nameOf } = renderHook(() => useQueryCatalog()).result.current;

describe(useResultsShape, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useResultsShape());

    expect(result.current).toStrictEqual({
      toResultsShape: expect.any(Function) as unknown,
      toUnknownError: expect.any(Function) as unknown,
    });
  });

  describe("toUnknownError", () => {
    it("accepts what the catalog holds", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          layout: "list",
          viewing: { view: "arcade" },
        }),
      ).toBeUndefined();
    });

    it.each([
      [{ viewing: { view: "nope" } }, "No view is named nope."],
      [{ selecting: { attributes: ["nope"] } }, "No field is named nope."],
    ])("refuses a slug the catalog lacks", (query, message) => {
      expect(
        toUnknownError(CATALOG, { display: [], layout: "list", ...query }),
      ).toStrictEqual(new ApiError(message, "NOT_FOUND"));
    });
  });

  describe("toResultsShape", () => {
    it("counts a facet for an attribute no meander has, as the API does", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({ slug: "size", valueType: null }),
          toApiAttribute({
            isDisabled: true,
            parents: [{ order: 1, slug: "size" }],
            slug: "rows",
          }),
          toApiAttribute({
            parents: [{ order: 2, slug: "size" }],
            slug: "columns",
          }),
        ],
      });

      expect(
        toResultsShape(
          catalog,
          {
            grouping: { facets: ["size"] },
            selecting: { attributes: [] },
          },
          nameOf,
        ).depth,
      ).toBe(2);
    });
  });
});
