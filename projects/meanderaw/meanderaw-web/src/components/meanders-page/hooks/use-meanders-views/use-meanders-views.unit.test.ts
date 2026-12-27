import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import {
  API_ATTRIBUTES,
  toApiAttribute,
  toApiValue,
} from "../../../../../testing/meanderaw-attributes";
import { toQueryCatalog } from "../../meanders-page.utilities";
import { useResultsShape } from "../use-results-shape/use-results-shape";

import { useMeandersViews } from "./use-meanders-views";

import type { QueryState } from "@codebase/presentation";

const { toUnknownError } = renderHook(() => useResultsShape()).result.current;
const { toViewAttribute, toViews } = renderHook(() => useMeandersViews()).result
  .current;

const CATALOG = toQueryCatalog(API_ATTRIBUTES);

describe(useMeandersViews, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeandersViews());

    expect(result.current).toStrictEqual({
      toViewAttribute: expect.any(Function) as unknown,
      toViews: expect.any(Function) as unknown,
    });
  });

  describe(toViews, () => {
    const viewed = (
      filtering: QueryState["filtering"],
    ): ReturnType<typeof toViews> =>
      toViews(CATALOG, {
        display: [],
        layout: "list",
        ...(filtering && { filtering }),
      });

    it("makes a view of each value of the grouped attribute, in its order", () => {
      expect(
        viewed(undefined).map(({ name, note, slug }) => [slug, name, note]),
      ).toStrictEqual([
        ["arcade", "Arcade", "1,234 meanders. Loops and forks."],
        ["comb", "Comb", "1 meander"],
      ]);
      expect(viewed(undefined)[0]?.links).toStrictEqual([
        { href: "https://example.org/arcade", label: "Reference" },
      ]);
    });

    it("replaces the viewed attribute's filter in place, keeping the rest", () => {
      const rows = { field: "rows", operator: "IS", values: ["3"] } as const;
      const comb = {
        field: "pattern",
        operator: "IS",
        values: ["comb"],
      } as const;
      const columns = {
        field: "columns",
        operator: "AT_LEAST",
        values: ["2"],
      } as const;

      expect(
        viewed({ rules: [rows, comb, columns] })[0]?.query?.filtering?.rules,
      ).toStrictEqual([
        rows,
        { field: "pattern", operator: "IS", values: ["arcade"] },
        columns,
      ]);
    });

    it("greys out a value no meander has, counting it 0", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({
            isGroupingDefault: true,
            slug: "pattern",
            valueType: "CATEGORY",
          }),
          toApiValue("pattern", 1, {
            count: null,
            isDisabled: true,
            slug: "none",
          }),
        ],
      });

      expect(
        toViews(catalog, { display: [], layout: "list" })[0],
      ).toMatchObject({ disabled: true, note: "0 meanders" });
    });
  });

  describe(toViewAttribute, () => {
    it("is the attribute the page groups by unpicked", () => {
      expect(toViewAttribute(CATALOG)?.slug).toBe("pattern");
    });

    it("is none where the page groups by nothing", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [toApiAttribute({ slug: "pattern" })],
      });

      expect(toViewAttribute(catalog)).toBeUndefined();
      expect(
        toUnknownError(catalog, {
          display: [],
          layout: "list",
          viewing: { view: "arcade" },
        }),
      ).toStrictEqual(new ApiError("No view is named arcade.", "NOT_FOUND"));
    });
  });
});
