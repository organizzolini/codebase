import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { SKYFIELD_GESTURE } from "../../use-skyfield-explorer.constants";

import { useSkyfieldGesturePreview } from "./use-skyfield-gesture-preview";

import type { SkyfieldCameraPose } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldViewPosition } from "../../use-skyfield-explorer.types";

describe(useSkyfieldGesturePreview, () => {
  it("returns its result", () => {
    const toCameraPose = vi.fn();
    const { rerender, result } = renderHook(() =>
      useSkyfieldGesturePreview(toCameraPose, "stereographic"),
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
      useSkyfieldGesturePreview(
        vi.fn<() => SkyfieldCameraPose>(),
        "stereographic",
      ),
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

  // The equator is 100 pixels from the pole, and the view 600 tall.
  it.each([
    ["the pole above the middle", "north", 60, 300, 1],
    ["the pole above the middle, past it", "north", 60, 0, -1],
    ["the south pole above the middle", "south", 60, 300, -1],
    ["the pole below the middle", "north", -60, 300, -1],
    ["the pole below the middle, past it", "north", -60, 600, 1],
    ["the far pole in the middle, above it", "north", 180, 290, 0.4],
    ["a pole under the pointer", "north", 0, 300, 0],
  ] as const)(
    "turns the sky with the pointer: %s",
    (_case, pole, aimDegrees, clientY, turned) => {
      const { result } = renderHook(() =>
        useSkyfieldGesturePreview(
          vi.fn<() => SkyfieldCameraPose>(),
          "stereographic",
        ),
      );
      const { publishSkyfieldProjection } = renderHook(() => useSkyfieldStore())
        .result.current;

      publishSkyfieldProjection({
        canvas: document.createElement("canvas"),
        view: createSkyfieldView(
          createSkyfieldScene(),
          createSkyfieldFrame({ aimDegrees, pole, rotationDegrees: 75 }),
        ),
        wheelShapes: [],
      });

      expect(
        result.current.preview.computePanPosition(
          {
            bottomAltitudeDegrees: 0,
            longitudeDegrees: 0,
            verticalFieldOfViewDegrees: 80,
          },
          { clientY, deltaX: 10, deltaY: 0 },
          null,
        ).longitudeDegrees,
      ).toBeCloseTo(turned, 1);

      publishSkyfieldProjection();
    },
  );

  it("turns a cylindrical map with the pointer, wherever it is held", () => {
    const { result } = renderHook(() =>
      useSkyfieldGesturePreview(
        vi.fn<() => SkyfieldCameraPose>(),
        "equirectangular",
      ),
    );
    const { publishSkyfieldProjection } = renderHook(() => useSkyfieldStore())
      .result.current;

    publishSkyfieldProjection({
      canvas: document.createElement("canvas"),
      view: createSkyfieldView(
        createSkyfieldScene(),
        createSkyfieldFrame({ pole: "south", projection: "equirectangular" }),
      ),
      wheelShapes: [],
    });

    for (const clientY of [0, 300, 600]) {
      expect(
        result.current.preview.computePanPosition(
          {
            bottomAltitudeDegrees: 0,
            longitudeDegrees: 0,
            verticalFieldOfViewDegrees: 80,
          },
          { clientY, deltaX: 10, deltaY: 20 },
          null,
        ),
      ).toMatchObject({ bottomAltitudeDegrees: 2, longitudeDegrees: 1 });
    }

    publishSkyfieldProjection();
  });

  it("leaves an ellipse alone in an upright drag, and turns it in a level one", () => {
    const toCameraPose = vi.fn<() => SkyfieldCameraPose>(() => ({
      altitudeDegrees: 0,
      longitudeDegrees: 0,
      zoom: 1,
    }));
    const { preview } = renderHook(() =>
      useSkyfieldGesturePreview(toCameraPose, "hammer"),
    ).result.current;
    const { publishSkyfieldCameraPose } = renderHook(() => useSkyfieldStore())
      .result.current;
    const state = SKYFIELD_GESTURE.current;
    const drag = (deltaX: number, deltaY: number): void => {
      preview.schedulePreview(
        preview.computePanPosition(
          preview.readGestureStart(state),
          { clientY: 0, deltaX, deltaY },
          null,
        ),
        { panned: true, state, writeViewPosition: vi.fn<() => void>() },
      );
    };

    publishSkyfieldCameraPose({
      altitudeDegrees: 0,
      longitudeDegrees: 0,
      projection: "hammer",
      zoom: 1,
    });
    drag(0, 90);

    // Nothing previewed, so nothing to write and no focus let go.
    expect(toCameraPose).not.toHaveBeenCalled();
    expect(state.commitTimer).toBeUndefined();

    drag(80, 90);

    expect(toCameraPose).toHaveBeenCalledExactlyOnceWith({
      bottomAltitudeDegrees: 0,
      longitudeDegrees: 9,
      verticalFieldOfViewDegrees: 90,
    });

    // A zoom while that waits is not taken for a still drag.
    preview.previewZoom(45, {
      state,
      writeViewPosition: vi.fn<() => void>(),
    });

    expect(toCameraPose).toHaveBeenCalledTimes(2);

    clearTimeout(state.commitTimer);
    state.commitTimer = undefined;
    state.panned = false;
    publishSkyfieldCameraPose();
  });

  it.each([
    ["stereographic", 450],
    ["orthographic", 450],
    ["equirectangular", 750],
    ["mercator", 750],
    ["mollweide", 750],
    ["hammer", 750],
  ] as const)("zooms a %s map out to %d° at most", (projection, widest) => {
    const toCameraPose = vi.fn<(position: SkyfieldViewPosition) => never>();
    const { preview } = renderHook(() =>
      useSkyfieldGesturePreview(toCameraPose, projection),
    ).result.current;
    const state = SKYFIELD_GESTURE.current;

    state.pending = { ...state.pending, verticalFieldOfViewDegrees: 90 };
    preview.previewZoom(9999, {
      state,
      writeViewPosition: vi.fn<() => void>(),
    });

    expect(toCameraPose.mock.calls[0]?.[0]).toMatchObject({
      verticalFieldOfViewDegrees: widest,
    });

    clearTimeout(state.commitTimer);
    state.commitTimer = undefined;
  });

  it.each([
    ["stereographic", -135, 225],
    ["orthographic", -135, 225],
    ["gnomonic", -135, 225],
    ["mercator", -90, 90],
    ["mollweide", 0, 0],
  ] as const)(
    "stops a %s drag between altitudes %d and %d, from the link and the screen alike",
    (projection, lowest, highest) => {
      const { result } = renderHook(() =>
        useSkyfieldGesturePreview(
          vi.fn<() => SkyfieldCameraPose>(),
          projection,
        ),
      );
      const { publishSkyfieldCameraPose } = renderHook(() => useSkyfieldStore())
        .result.current;
      const { computePanPosition, readGestureStart } = result.current.preview;
      const stop = (deltaY: number): number =>
        computePanPosition(
          {
            bottomAltitudeDegrees: 0,
            longitudeDegrees: 0,
            verticalFieldOfViewDegrees: 80,
          },
          { clientY: 0, deltaX: 0, deltaY },
          null,
        ).bottomAltitudeDegrees;
      const start = (altitudeDegrees: number): number => {
        publishSkyfieldCameraPose({
          altitudeDegrees,
          longitudeDegrees: 0,
          projection,
          zoom: 1,
        });

        return readGestureStart(SKYFIELD_GESTURE.current).bottomAltitudeDegrees;
      };

      expect([stop(-9999), stop(9999)]).toStrictEqual([lowest, highest]);
      expect([start(-400), start(400)]).toStrictEqual([lowest, highest]);

      publishSkyfieldCameraPose();
    },
  );
});
