import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";
import { DEFAULT_SELECTING } from "../../numbers-page.constants";

import { useResults } from "./use-results";

import type { QueryState } from "@codebase/presentation";

const VALUE: QueryState = { display: [], layout: "list" };

describe(useResults, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useResults(CATALOG, VALUE));

    expect(result.current).toStrictEqual({
      defaultSelecting: DEFAULT_SELECTING,
      depth: 0,
      handleTotal: expect.any(Function),
      results: {
        drawn: new Map(),
        kept: new Set(),
        levels: new Map(),
        numbers: new Map(),
      },
      shown: { ...VALUE, selecting: DEFAULT_SELECTING },
      total: undefined,
    });
  });

  it("keeps a total across a page turn, not across another query", () => {
    const { rerender, result } = renderHook(
      ({ value }) => useResults(CATALOG, value),
      { initialProps: { value: VALUE } },
    );

    act(() => {
      result.current.handleTotal(60);
    });
    rerender({ value: { ...VALUE, pagination: { page: 2, size: 50 } } });

    expect(result.current.total).toBe(60);

    rerender({ value: { ...VALUE, viewing: { view: "by-parity" } } });

    expect(result.current.total).toBeUndefined();
  });
});
