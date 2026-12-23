import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldScene,
  createSkyfieldStyle,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldBodies } from "./use-skyfield-bodies";

describe(useSkyfieldBodies, () => {
  it("returns its result", () => {
    const view = createSkyfieldView(
      createSkyfieldScene(
        {},
        {
          bodies: [
            {
              color: "#ff0000",
              name: "Mars",
              point: [0, 0],
              radius: 5,
              slug: "mars",
            },
          ],
        },
      ),
    );
    const { result } = renderHook(() =>
      useSkyfieldBodies({
        almanac: undefined,
        highlight: undefined,
        style: createSkyfieldStyle(),
        symbols: "emojis",
        view,
      }),
    );

    const { bodyShapes } = result.current;

    expect(result.current).toStrictEqual({ bodyShapes });
    expect(bodyShapes).toMatchObject([
      { kind: "path", origin: { x: 400, y: 200 } },
      { kind: "mark", point: { x: 400, y: 200 } },
    ]);
  });
});
