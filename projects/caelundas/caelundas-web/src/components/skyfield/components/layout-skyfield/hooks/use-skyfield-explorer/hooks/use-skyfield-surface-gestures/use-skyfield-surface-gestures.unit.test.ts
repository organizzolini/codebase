import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { useSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target";
import { useSkyfieldHover } from "../use-skyfield-hover/use-skyfield-hover";
import { useSkyfieldPendingWrite } from "../use-skyfield-pending-write/use-skyfield-pending-write";

import { useSkyfieldSurfaceGestures } from "./use-skyfield-surface-gestures";

const SETTINGS = {
  bottomAltitudeDegrees: 0,
  longitudeDegrees: 0,
  verticalFieldOfViewDegrees: 90,
};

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
            SETTINGS,
            targeting.current.target,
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
  });
});
