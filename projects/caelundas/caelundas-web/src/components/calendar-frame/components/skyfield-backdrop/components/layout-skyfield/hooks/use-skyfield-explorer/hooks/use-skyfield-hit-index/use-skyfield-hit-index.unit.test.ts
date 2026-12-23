import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
      readHitIndex: expect.any(Function) as unknown,
    });
  });

  it("keeps one index a frame, and gives a new frame a new one", () => {
    const { rerender, result } = renderHook(() => useSkyfieldHitIndex());
    const view = {
      constellations: [],
      labels: [],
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
});
