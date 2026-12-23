import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldHitIndex } from "./use-skyfield-hit-index";

describe(useSkyfieldHitIndex, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());

    expect(result.current).toStrictEqual({
      readHit: expect.any(Function) as unknown,
      readHitIndex: expect.any(Function) as unknown,
    });
  });

  it("keeps one index a frame, and gives a new frame a new one", () => {
    const { rerender, result } = renderHook(() => useSkyfieldHitIndex());
    const view = {
      constellations: [],
      labelShapes: [],
      lines: true,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              {
                color: "#ffffff",
                name: "Mars",
                point: [6, 0],
                radius: 7,
                slug: "mars",
              },
            ],
          },
        ),
      ),
    };
    const { readHitIndex } = result.current;
    const first = readHitIndex(view);

    expect(first.items).toHaveLength(1);
    expect(readHitIndex({ ...view })).toBe(first);

    rerender();

    expect(result.current.readHitIndex).toBe(readHitIndex);

    const turned = readHitIndex({
      ...view,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              {
                color: "#ffffff",
                name: "Mars",
                point: [6, 0],
                radius: 7,
                slug: "mars",
              },
            ],
          },
        ),
        createSkyfieldFrame({ rotationDegrees: 90 }),
      ),
    });

    expect(turned).not.toBe(first);
    expect(turned.items[0]).toMatchObject({ point: { x: 400, y: 400 } });
  });

  it.each([
    ["the labels", { labelShapes: [] }],
    ["the lines", { lines: false }],
    ["the constellations", { constellations: [] }],
  ])("builds again once %s change", (_name, changed) => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const view = {
      constellations: [],
      labelShapes: [],
      lines: true,
      view: createSkyfieldView(),
    };
    const first = result.current.readHitIndex(view);

    expect(result.current.readHitIndex({ ...view, ...changed })).not.toBe(
      first,
    );
  });

  it("reads the labels to measure only when it builds", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const labelShapes: never[] = [];
    // Measuring is the only thing that walks the shapes.
    const walk = vi.spyOn(labelShapes, Symbol.iterator);
    const view = {
      constellations: [],
      labelShapes,
      lines: true,
      view: createSkyfieldView(),
    };

    expect(walk).not.toHaveBeenCalled();

    result.current.readHitIndex(view);
    result.current.readHitIndex(view);

    expect(walk).toHaveBeenCalledTimes(1);
  });
});
