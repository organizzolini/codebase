import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target";
import { useSkyfieldHover } from "../use-skyfield-hover/use-skyfield-hover";
import { useSkyfieldPendingWrite } from "../use-skyfield-pending-write/use-skyfield-pending-write";

import { useSkyfieldSurfaceGestures } from "./use-skyfield-surface-gestures";

import type { PointerEvent } from "react";

const SETTINGS = {
  bottomAltitudeDegrees: 0,
  longitudeDegrees: 0,
  projection: "stereographic",
  verticalFieldOfViewDegrees: 90,
} as const;

describe(useSkyfieldSurfaceGestures, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const readHit = vi.fn();
    const { result: targeting } = renderHook(() => useSkyfieldTarget(), {
      wrapper,
    });
    const { result } = renderHook(
      () =>
        useSkyfieldSurfaceGestures({
          hover: useSkyfieldHover({
            constellationCards: true,
            readHit,
            starCards: true,
          }),
          pendingWrite: useSkyfieldPendingWrite(
            targeting.current.target,
            SETTINGS.projection,
          ),
          settings: SETTINGS,
          surfaceReference: { current: null },
          targeting: targeting.current,
        }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      dragging: false,
      handlers: expect.any(Object) as unknown,
    });

    const { subscribeLiveSkyfieldCamera } = renderHook(() => useSkyfieldStore())
      .result.current;
    const previewed = vi.fn();
    const unsubscribe = subscribeLiveSkyfieldCamera(previewed);
    const at = (clientX: number): PointerEvent<HTMLDivElement> =>
      ({
        button: 0,
        clientX,
        clientY: 100,
        currentTarget: { setPointerCapture: vi.fn() },
        isPrimary: true,
        pointerId: 1,
        pointerType: "mouse",
      }) as unknown as PointerEvent<HTMLDivElement>;

    act(() => {
      result.current.handlers.onPointerDown(at(100));
    });

    expect(result.current.dragging).toBe(true);

    act(() => {
      result.current.handlers.onPointerMove(at(160));
    });
    await waitFor(() => {
      expect(previewed).toHaveBeenCalledWith(
        expect.objectContaining({ longitudeDegrees: expect.any(Number) }),
        expect.anything(),
      );
    });
    act(() => {
      result.current.handlers.cancelDrag(at(160));
    });
    unsubscribe();

    expect(result.current.dragging).toBe(false);
  });
});
