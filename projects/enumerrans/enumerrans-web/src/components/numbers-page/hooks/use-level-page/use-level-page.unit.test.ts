import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelPage } from "./use-level-page";

import type { NumbersState } from "../../numbers-page.types";

const QUERY: NumbersState = {
  display: [],
  layout: "list",
  pagination: { page: 4, size: 25 },
};

describe(useLevelPage, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, []));

    expect(result.current).toStrictEqual({ page: 4, query: QUERY, size: 25 });
  });

  it("starts an opened heading at page 1 with the query's size", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, ["parity/even"]));

    expect(result.current.page).toBe(1);
    expect(result.current.query.pagination).toStrictEqual({
      page: 1,
      size: 25,
    });
  });

  it("reads an opened heading's page from the query, by its path", () => {
    const { result } = renderHook(() =>
      useLevelPage({ ...QUERY, open: { "parity/even>size/large": 3 } }, [
        "parity/even",
        "size/large",
      ]),
    );

    expect(result.current.page).toBe(3);
  });
});
