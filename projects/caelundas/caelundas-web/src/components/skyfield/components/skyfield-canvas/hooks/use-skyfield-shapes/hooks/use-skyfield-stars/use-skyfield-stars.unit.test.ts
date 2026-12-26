import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldStars } from "./use-skyfield-stars";

const { shapeStars } = renderHook(() => useSkyfieldStars()).result.current;

describe(useSkyfieldStars, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldStars());

    expect(result.current).toStrictEqual({
      shapeStars: expect.any(Function) as unknown,
    });
  });

  it("fills one path for each color", () => {
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar(),
        createSkyfieldStar({ rightAscensionHours: 6 }),
        createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
      ],
    });
    const recording = paintShapes(
      shapeStars(createSkyfieldView(scene), createSkyfieldOptions()),
    );

    const [first] = recording.named("arc");

    expect(recording.named("fill")).toHaveLength(2);
    expect(recording.named("arc")).toHaveLength(3);
    // Magnitude 4: 2.9 less 4 times 0.34.
    expect(first?.args[2]).toBeCloseTo(1.54);
  });

  it("puts a glow behind a bright star, 4.2 radii wide", () => {
    const scene = createSkyfieldScene({
      stars: [createSkyfieldStar({ magnitude: 0 })],
    });
    const recording = paintShapes(
      shapeStars(createSkyfieldView(scene), createSkyfieldOptions()),
    );

    const [glow] = recording.named("drawImage");

    expect(glow?.args[3]).toBeCloseTo(2 * 4.2 * 2.9);
  });

  it("outlines the Pleiades on the interactive sky alone", () => {
    const scene = createSkyfieldScene({
      stars: [createSkyfieldStar({ hipparcosNumber: 17_702 })],
    });
    const strokes = [true, false].map((interactive) =>
      paintShapes(
        shapeStars(
          createSkyfieldView(scene),
          createSkyfieldOptions({ interactive }),
        ),
      )
        .named("stroke")
        .map((call) => call.state),
    );

    expect(
      paintShapes(
        shapeStars(
          createSkyfieldView(scene),
          createSkyfieldOptions({ interactive: true }),
        ),
      )
        .named("moveTo")
        .map((call) => call.args),
    ).toStrictEqual([[expect.closeTo(401.54), 200]]);
    expect(strokes[0]).toMatchObject([
      { lineCap: "round", lineWidth: 1.5, strokeStyle: "#7dd3fc" },
    ]);
    expect(strokes[1]).toStrictEqual([]);
  });

  it("restyles a Pleiad within its color's batch", () => {
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar({ hipparcosNumber: 17_702 }),
        createSkyfieldStar({ rightAscensionHours: 6 }),
        createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
      ],
    });
    const recording = paintShapes(
      shapeStars(
        createSkyfieldView(scene),
        createSkyfieldOptions({ interactive: true }),
      ),
    );

    expect(
      recording.named("fill").map((call) => call.state["fillStyle"]),
    ).toStrictEqual(["#ffffff", "#7dd3fc", "#ff0000"]);
  });

  it("enlarges the dots in the tuning view", () => {
    const scene = createSkyfieldScene({ stars: [createSkyfieldStar()] });
    const recording = paintShapes(
      shapeStars(
        createSkyfieldView(
          scene,
          createSkyfieldFrame({
            tuning: { backdrop: createSkyfieldFrame(), inner: 0, outer: 200 },
          }),
        ),
        createSkyfieldOptions(),
      ),
    );

    expect(recording.named("arc")[0]?.args[2]).toBeCloseTo(1.54 * 2.4);
  });
});
