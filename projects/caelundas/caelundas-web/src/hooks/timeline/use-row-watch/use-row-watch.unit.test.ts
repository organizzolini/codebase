import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useRowWatch } from "./use-row-watch";

const { watchVisibleRows } = renderHook(() => useRowWatch()).result.current;

describe(useRowWatch, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowWatch());

    expect(result.current).toStrictEqual({
      watchVisibleRows: expect.any(Function) as unknown,
    });
  });

  it("reports nothing until a body is found, and stops on cleanup", () => {
    const onChange = vi.fn();
    const stop = watchVisibleRows(document.createElement("div"), onChange);

    stop();

    expect(onChange).not.toHaveBeenCalled();
  });
});
