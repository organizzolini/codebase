import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldShapes } from "./use-skyfield-shapes";

import type { SkyfieldShape } from "./use-skyfield-shapes.types";

describe(useSkyfieldShapes, () => {
  it("returns its result", () => {
    const view = createSkyfieldView(
      createSkyfieldScene({
        ecliptic: [
          [0, 0],
          [6, 0],
        ],
        stars: [createSkyfieldStar()],
      }),
    );
    const marker = (color: string): SkyfieldShape => ({
      circles: [],
      color,
      kind: "dots",
    });
    const { result } = renderHook(() =>
      useSkyfieldShapes({
        bodyShapes: [marker("bodies")],
        highlight: undefined,
        labelShapes: [marker("labels")],
        style: createSkyfieldStyle(),
        view,
      }),
    );

    const { shapes } = result.current;

    expect(result.current).toStrictEqual({ shapes });
    expect(
      shapes.map((shape) => (shape.kind === "dots" ? shape.color : shape.kind)),
    ).toStrictEqual(["path", "labels", "glows", "#ffffff", "bodies"]);
  });
});
