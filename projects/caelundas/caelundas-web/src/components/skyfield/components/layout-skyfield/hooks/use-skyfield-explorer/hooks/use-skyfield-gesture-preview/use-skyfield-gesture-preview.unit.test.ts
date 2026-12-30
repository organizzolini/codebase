import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";

import { useSkyfieldGesturePreview } from "./use-skyfield-gesture-preview";

import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldViewPosition } from "../../use-skyfield-explorer.types";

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

  it("turns the other way about the south pole, above and below it alike", () => {
    const { result } = renderHook(() =>
      useSkyfieldGesturePreview(vi.fn<() => SkyfieldCameraPose>()),
    );
    const { publishSkyfieldProjection } = renderHook(() => useSkyfieldStore())
      .result.current;
    const pan = (
      pole: "north" | "south",
      clientY: number,
    ): SkyfieldViewPosition => {
      publishSkyfieldProjection({
        canvas: document.createElement("canvas"),
        view: createSkyfieldView(
          createSkyfieldScene(),
          createSkyfieldFrame({ pole }),
        ),
        wheelShapes: [],
      });

      return result.current.preview.computePanPosition(
        {
          bottomAltitudeDegrees: 0,
          longitudeDegrees: 0,
          verticalFieldOfViewDegrees: 80,
        },
        { clientY, deltaX: 10, deltaY: 20 },
        null,
      );
    };

    // The pole is drawn 300 pixels down; a pixel is a tenth of a degree.
    expect(pan("north", 600)).toMatchObject({
      bottomAltitudeDegrees: 2,
      longitudeDegrees: 1,
    });
    expect(pan("south", 600)).toMatchObject({
      bottomAltitudeDegrees: 2,
      longitudeDegrees: -1,
    });
    expect(pan("north", 0).longitudeDegrees).toBe(-1);
    expect(pan("south", 0).longitudeDegrees).toBe(1);
  });
});
