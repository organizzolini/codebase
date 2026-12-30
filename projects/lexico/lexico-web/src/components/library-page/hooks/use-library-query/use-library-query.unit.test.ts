import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LIBRARY_ATTRIBUTES } from "../../../../../testing/library-api";
import { RouterWrapper } from "../../../../../testing/router-wrapper";
import { toLibraryCatalog } from "../../library-page.utilities";

import { useLibraryQuery } from "./use-library-query";

import type { UseLibraryQueryResult } from "./use-library-query.types";
import type { QueryState } from "@codebase/presentation";

const CATALOG = toLibraryCatalog(LIBRARY_ATTRIBUTES);
const VALUE: QueryState = { display: [], layout: "list" };

/** The hook over a query, and what it writes to the link. */
function renderQuery(
  value: QueryState,
  catalog = CATALOG,
): {
  current: UseLibraryQueryResult;
  onChange: ReturnType<typeof vi.fn<(next: QueryState) => void>>;
} {
  const onChange = vi.fn<(next: QueryState) => void>();
  const { result } = renderHook(
    () => useLibraryQuery({ catalog, onChange, value }),
    { wrapper: RouterWrapper },
  );

  return { current: result.current, onChange };
}

describe(useLibraryQuery, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () =>
        useLibraryQuery({ catalog: CATALOG, onChange: vi.fn(), value: VALUE }),
      { wrapper: RouterWrapper },
    );

    expect(result.current).toStrictEqual({
      collapseAll: result.current.collapseAll,
      depth: 2,
      expandAll: result.current.expandAll,
      handleChange: result.current.handleChange,
      headers: [
        { name: "Title", slug: "title" },
        { name: "Author full name", slug: "author-full-name" },
        { name: "Era", slug: "era" },
        { name: "Author years", slug: "author-years" },
      ],
      notice: undefined,
      onTotal: result.current.onTotal,
      results: result.current.results,
      searches: [],
      shown: {
        ...VALUE,
        grouping: { facets: ["author", "work"] },
        selecting: {
          attributes: ["author-full-name", "era", "author-years"],
          metrics: ["texts", "works"],
        },
      },
      total: undefined,
      unknownError: undefined,
    });
  });

  it("leaves the defaults out of a change", () => {
    const { current, onChange } = renderQuery(VALUE);

    act(() => {
      current.handleChange({ ...current.shown, layout: "table" });
    });

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      layout: "table",
    });
  });

  it("writes that the default grouping was removed", () => {
    const { current, onChange } = renderQuery(VALUE);

    act(() => {
      current.handleChange({ ...current.shown, grouping: undefined });
    });

    expect(onChange.mock.lastCall?.[0].grouping).toStrictEqual({ facets: [] });
    expect(
      renderQuery({ ...VALUE, grouping: { facets: [] } }).current.depth,
    ).toBe(0);
  });

  it("writes no default while the catalog is read", () => {
    const { current, onChange } = renderQuery(VALUE, {
      ...toLibraryCatalog({
        ...LIBRARY_ATTRIBUTES,
        attributes: [],
        metrics: [],
      }),
      isLoading: true,
    });

    expect(current.shown.grouping).toBeUndefined();
    // Headings are on their way, so their skeletons are drawn.
    expect(current.depth).toBe(1);

    act(() => {
      current.handleChange({ ...current.shown, layout: "table" });
    });

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      layout: "table",
    });
  });

  it("names a slug the catalog lacks", () => {
    const { current } = renderQuery({
      ...VALUE,
      grouping: { facets: ["mood"] },
    });

    expect(current.unknownError?.message).toBe("No group is named mood.");
  });
});
