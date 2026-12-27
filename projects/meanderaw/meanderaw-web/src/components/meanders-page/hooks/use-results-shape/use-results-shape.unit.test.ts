import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import {
  API_ATTRIBUTES,
  toApiAttribute,
} from "../../../../../testing/meanderaw-attributes";
import { toQueryCatalog } from "../../meanders-page.utilities";

import { useResultsShape } from "./use-results-shape";

const { toResultsShape, toUnknownError } = renderHook(() => useResultsShape())
  .result.current;

const CATALOG = toQueryCatalog(API_ATTRIBUTES);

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
    it("counts a level for an attribute no meander has, as the API does", () => {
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
        toResultsShape(catalog, {
          grouping: { levels: ["size"] },
          selecting: { attributes: [] },
        }).depth,
      ).toBe(2);
    });
  });
});
