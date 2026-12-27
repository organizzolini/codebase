import { QueryClient } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePageQueries } from "./use-page-queries";

describe(usePageQueries, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      usePageQueries(new QueryClient(), null, {
        asked: new Map(),
        open: new Set(),
      }),
    );

    expect(result.current).toStrictEqual({
      groupPageOptions: expect.any(Function),
      parents: [],
      queries: [],
    });
  });
});
