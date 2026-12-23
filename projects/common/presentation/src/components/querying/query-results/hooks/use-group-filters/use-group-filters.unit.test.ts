import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupFilters } from "./use-group-filters";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../query-bar/query-bar.types";
import type { UseGroupFiltersResult } from "./use-group-filters.types";
import type { RenderHookResult } from "@testing-library/react";

const CATALOG: QueryCatalog = {
  attributes: [
    { discrete: {}, name: "Color", slug: "color", strips: ["group"] },
    { name: "Weight", slug: "weight", strips: ["sort"] },
  ],
  displays: [],
  layouts: [],
  views: [],
};

const OPTIONS = [{ name: "Red", slug: "red" }];

/** The hook over a read of options, a new function each render. */
function renderFilters(
  readOptions: (slug: string) => Promise<readonly QueryCatalogOption[]>,
): RenderHookResult<UseGroupFiltersResult<QueryCatalog>, unknown> {
  return renderHook(() =>
    useGroupFilters(CATALOG, async (slug) => readOptions(slug)),
  );
}

describe(useGroupFilters, () => {
  it("returns its result", () => {
    const { result } = renderFilters(vi.fn());

    expect(result.current).toStrictEqual({
      catalog: CATALOG,
      failures: {},
      loadFilters: result.current.loadFilters,
    });
  });

  it("fills a group with its options, reading it once", async () => {
    const readOptions = vi.fn<() => Promise<QueryCatalogOption[]>>();
    readOptions.mockResolvedValue(OPTIONS);
    const { result } = renderFilters(readOptions);

    act(() => {
      result.current.loadFilters("color");
      result.current.loadFilters("color");
    });

    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual(OPTIONS);
    });
    act(() => {
      result.current.loadFilters("color");
    });
    expect(readOptions).toHaveBeenCalledExactlyOnceWith("color");
  });

  it("keeps the failure of a read, and clears it as it asks again", async () => {
    const readOptions = vi.fn<() => Promise<QueryCatalogOption[]>>();
    readOptions.mockRejectedValueOnce("Down.").mockResolvedValue(OPTIONS);
    const { result } = renderFilters(readOptions);

    act(() => {
      result.current.loadFilters("color");
    });
    await waitFor(() => {
      expect(result.current.failures["color"]?.message).toBe("Down.");
    });
    expect(
      result.current.catalog.attributes[0]?.discrete?.options,
    ).toBeUndefined();

    act(() => {
      result.current.loadFilters("color");
    });

    expect(result.current.failures).toStrictEqual({});
    await waitFor(() => {
      expect(
        result.current.catalog.attributes[0]?.discrete?.options,
      ).toStrictEqual(OPTIONS);
    });
  });
});
