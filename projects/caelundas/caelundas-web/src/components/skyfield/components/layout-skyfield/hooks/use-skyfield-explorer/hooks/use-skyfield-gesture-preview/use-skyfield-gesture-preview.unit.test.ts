import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldGesturePreview } from "./use-skyfield-gesture-preview";

describe(useSkyfieldGesturePreview, () => {
  it("returns its result", () => {
    const toCameraPose = vi.fn();
    const { rerender, result } = renderHook(() =>
      useSkyfieldGesturePreview(toCameraPose),
    );
    const first = result.current.preview;

    rerender();

    expect(result.current.preview).toBe(first);
    expect(result.current).toStrictEqual({
      preview: {
        computePanPosition: expect.any(Function) as unknown,
        hasPendingPan: expect.any(Function) as unknown,
        previewZoom: expect.any(Function) as unknown,
        readGestureStart: expect.any(Function) as unknown,
        schedulePreview: expect.any(Function) as unknown,
      },
    });
  });
});
