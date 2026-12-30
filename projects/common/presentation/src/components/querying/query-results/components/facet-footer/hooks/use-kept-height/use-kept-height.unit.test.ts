import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useKeptHeight } from "./use-kept-height";

const FACET: Parameters<typeof useKeptHeight>[0] = {
  layout: "list",
  onTurn: () => {},
  page: 1,
  pathKey: "color/red",
};

describe(useKeptHeight, () => {
  it("turns the page, holding nothing with no facet drawn to measure", () => {
    const onTurn = vi.fn<Parameters<typeof useKeptHeight>[0]["onTurn"]>();
    const { rerender, result } = renderHook(useKeptHeight, {
      initialProps: { ...FACET, onTurn },
    });

    act(() => {
      result.current.turn({ page: 2, size: 50 });
    });
    rerender({ ...FACET, onTurn, page: 2 });

    expect(onTurn).toHaveBeenCalledExactlyOnceWith({ page: 2, size: 50 });
    expect(result.current.height).toBe(0);
  });
});
