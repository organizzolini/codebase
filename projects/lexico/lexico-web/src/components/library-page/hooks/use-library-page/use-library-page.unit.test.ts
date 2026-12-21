import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLibraryPage } from "./use-library-page";

import type { LibrarySearchParameters } from "../../library-page.types";

/** Runs the search updater the hook gave navigate against a previous search. */
function applied(
  navigate: ReturnType<typeof vi.fn<(options: unknown) => void>>,
  previous: LibrarySearchParameters,
): LibrarySearchParameters {
  const [options] = navigate.mock.calls[0] as [
    { search: (previous: LibrarySearchParameters) => LibrarySearchParameters },
  ];

  return options.search(previous);
}

describe(useLibraryPage, () => {
  it("returns its result", () => {
    const navigate = vi.fn<(options: unknown) => void>();
    const { result } = renderHook(() => useLibraryPage(navigate));

    expect(result.current).toStrictEqual({
      handleFilters: expect.any(Function) as unknown,
      handleGroups: expect.any(Function) as unknown,
      handleLimit: expect.any(Function) as unknown,
      handlePage: expect.any(Function) as unknown,
      handleSearch: expect.any(Function) as unknown,
      handleSorts: expect.any(Function) as unknown,
    });
  });

  it("keeps handleSearch the same across renders while navigate is the same", () => {
    const navigate = vi.fn<(options: unknown) => void>();
    const { rerender, result } = renderHook(() => useLibraryPage(navigate));
    const first = result.current.handleSearch;

    rerender();

    expect(result.current.handleSearch).toBe(first);
  });

  it("starts a new search from the first page", () => {
    const navigate = vi.fn<(options: unknown) => void>();
    const { result } = renderHook(() => useLibraryPage(navigate));

    result.current.handleSearch("vergil");

    expect(applied(navigate, { page: 2 })).toStrictEqual({
      page: undefined,
      search: "vergil",
    });
  });

  it("leaves the URL bare on the first page", () => {
    const navigate = vi.fn<(options: unknown) => void>();
    const { result } = renderHook(() => useLibraryPage(navigate));

    result.current.handlePage(1);

    expect(applied(navigate, { page: 3 })).toStrictEqual({ page: undefined });
  });

  it("replaces the filters but keeps group, limit, search, and sort", () => {
    const navigate = vi.fn<(options: unknown) => void>();
    const { result } = renderHook(() => useLibraryPage(navigate));

    result.current.handleFilters({});

    expect(
      applied(navigate, { limit: 25, page: 4, search: "a" }),
    ).toStrictEqual({
      group: undefined,
      limit: 25,
      search: "a",
      sort: undefined,
    });
  });
});
