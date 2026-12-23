import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelPage } from "./use-level-page";

import type { QueryState } from "../../../query-bar/query-bar.types";

const QUERY: QueryState = {
  display: [],
  layout: "grid",
  pagination: { page: 4, size: 25 },
};

describe(useLevelPage, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, []));

    expect(result.current).toStrictEqual({ page: 4, query: QUERY, size: 25 });
  });

  it("starts an opened heading at page 1 with the query's size", () => {
    const { result } = renderHook(() => useLevelPage(QUERY, ["color/red"]));

    expect(result.current.page).toBe(1);
    expect(result.current.query.pagination).toStrictEqual({
      page: 1,
      size: 25,
    });
  });

  it("reads an opened heading's page from the query, by its path", () => {
    const { result } = renderHook(() =>
      useLevelPage({ ...QUERY, open: { "color/red>shape/round": 3 } }, [
        "color/red",
        "shape/round",
      ]),
    );

    expect(result.current.page).toBe(3);
  });
});
