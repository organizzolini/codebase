import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldView } from "./use-skyfield-view";

describe(useSkyfieldView, () => {
  it("returns its result", () => {
    const scene = createSkyfieldScene();
    const frame = createSkyfieldFrame();
    const { rerender, result } = renderHook(
      (properties) => useSkyfieldView(properties),
      {
        initialProps: { drift: false, frame, scene },
      },
    );
    const first = result.current;

    expect(result.current).toStrictEqual({ view: first.view });
    expect(first.view.frame).toBe(frame);

    rerender({ drift: false, frame, scene: { ...scene, highlight: "x" } });

    expect(result.current.view).toBe(first.view);

    rerender({ drift: true, frame, scene });

    expect(result.current.view.frame.viewport).toStrictEqual({
      height: 1000,
      width: 1000,
    });
  });
});
