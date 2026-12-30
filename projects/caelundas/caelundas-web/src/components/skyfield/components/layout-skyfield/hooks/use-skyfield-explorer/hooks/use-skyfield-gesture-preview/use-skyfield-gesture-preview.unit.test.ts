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

  it.each([
    ["stereographic", -90, 90],
    ["orthographic", -45, 90],
    ["gnomonic", -40, 90],
    ["mercator", -90, 90],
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
      expect([start(-200), start(200)]).toStrictEqual([lowest, highest]);

      publishSkyfieldCameraPose();
    },
  );
});
