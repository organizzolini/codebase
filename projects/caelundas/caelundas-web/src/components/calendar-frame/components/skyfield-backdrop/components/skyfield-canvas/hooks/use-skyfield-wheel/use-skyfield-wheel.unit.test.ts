import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldScene,
  createSkyfieldStyle,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldWheel } from "./use-skyfield-wheel";

describe(useSkyfieldWheel, () => {
  it("returns its result", () => {
    installRecordingContext();

    const view = createSkyfieldView(
      createSkyfieldScene({
        signLabels: [{ point: [0, 0], sign: "aries" }],
      }),
    );
    const style = createSkyfieldStyle();
    const { rerender, result } = renderHook(() =>
      useSkyfieldWheel({ style, symbols: "emojis", view }),
    );
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual({ wheelShapes: first.wheelShapes });
    expect(result.current.wheelShapes).toBe(first.wheelShapes);
    expect(first.wheelShapes).toMatchObject([{ key: "sign:aries" }]);
  });
});
