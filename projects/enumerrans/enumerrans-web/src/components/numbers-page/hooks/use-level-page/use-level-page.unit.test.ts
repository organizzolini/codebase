import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelPage } from "./use-level-page";

import type { QueryState } from "@codebase/presentation";

const QUERY: QueryState = {
  display: [],
  layout: "list",
  pagination: { page: 4, size: 25 },
};

describe(useLevelPage, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, []));

    expect(result.current).toStrictEqual({
      page: 4,
      query: QUERY,
      setPage: expect.any(Function),
      size: 25,
    });
  });

  it("starts an opened heading at page 1 with the URL's size", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, ["parity/even"]));

    expect(result.current.page).toBe(1);
    expect(result.current.query.pagination).toStrictEqual({
      page: 1,
      size: 25,
    });
  });

  it("keeps a page chosen in an opened heading, and starts again when the query changes", () => {
    const { rerender, result } = renderHook(
      ({ query }) => useLevelPage(query, ["parity/even"]),
      { initialProps: { query: QUERY } },
    );

    act(() => {
      result.current.setPage(3);
    });

    expect(result.current.page).toBe(3);

    rerender({ query: { ...QUERY, layout: "table" } });

    expect(result.current.page).toBe(1);
  });
});
