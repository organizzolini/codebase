import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSkyfieldPinch } from "./use-skyfield-pinch";

import type { PointerEvent } from "react";

function pointer(
  pointerId: number,
  pointerType = "touch",
): PointerEvent<HTMLDivElement> {
  return {
    clientX: pointerId * 100,
    clientY: 0,
    isPrimary: pointerId === 1,
    pointerId,
    pointerType,
  } as unknown as PointerEvent<HTMLDivElement>;
}

describe(useSkyfieldPinch, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPinch());

    expect(result.current).toStrictEqual({
      lift: expect.any(Function) as unknown,
      move: expect.any(Function) as unknown,
      press: expect.any(Function) as unknown,
    });
  });

  it("leaves mouse and pen pointers alone", () => {
    const { result } = renderHook(() => useSkyfieldPinch());
    const readFieldOfView = vi.fn<() => number>();
    const callback = vi.fn<() => void>();

    for (const event of [pointer(1, "mouse"), pointer(2, "pen")]) {
      expect(result.current.press(event, readFieldOfView)).toBe(false);
      expect(result.current.move(event, callback)).toBe(false);
      expect(result.current.lift(event, callback)).toBe(false);
    }

    expect(readFieldOfView).not.toHaveBeenCalled();
    expect(callback).not.toHaveBeenCalled();
  });
});
