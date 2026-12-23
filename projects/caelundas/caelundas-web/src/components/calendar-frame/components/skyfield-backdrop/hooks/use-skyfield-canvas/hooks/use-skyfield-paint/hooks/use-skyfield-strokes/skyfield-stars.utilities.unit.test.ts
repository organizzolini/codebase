import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldPen,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { drawStars } from "./skyfield-stars.utilities";

describe(drawStars, () => {
  it("fills one path for each color", () => {
    const recording = installRecordingContext();
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar(),
        createSkyfieldStar({ rightAscensionHours: 6 }),
        createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
      ],
    });

    drawStars(
      createSkyfieldPen(recording.context),
      scene,
      createSkyfieldStyle(),
    );

    const [first] = recording.named("arc");

    expect(recording.named("fill")).toHaveLength(2);
    expect(recording.named("arc")).toHaveLength(3);
    // Magnitude 4: 2.9 less 4 times 0.34.
    expect(first?.args[2]).toBeCloseTo(1.54);
  });

  it("puts a glow behind a bright star, 4.2 radii wide", () => {
    const recording = installRecordingContext();
    const scene = createSkyfieldScene({
      stars: [createSkyfieldStar({ magnitude: 0 })],
    });

    drawStars(
      createSkyfieldPen(recording.context),
      scene,
      createSkyfieldStyle(),
    );

    const [glow] = recording.named("drawImage");

    expect(glow?.args[3]).toBeCloseTo(2 * 4.2 * 2.9);
  });

  it("outlines the Pleiades on the interactive sky alone", () => {
    const scene = createSkyfieldScene({
      stars: [createSkyfieldStar({ hipparcosNumber: 17_702 })],
    });
    const strokes = [true, false].map((mapBoundary) => {
      const recording = installRecordingContext();

      drawStars(
        createSkyfieldPen(recording.context),
        scene,
        createSkyfieldStyle({ mapBoundary }),
      );

      return recording.named("stroke").map((call) => call.state);
    });

    expect(strokes[0]).toMatchObject([
      { lineWidth: 1.5, strokeStyle: "#7dd3fc" },
    ]);
    expect(strokes[1]).toStrictEqual([]);
  });

  it("restyles a Pleiad within its color's batch", () => {
    const recording = installRecordingContext();
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar({ hipparcosNumber: 17_702 }),
        createSkyfieldStar({ rightAscensionHours: 6 }),
        createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
      ],
    });

    drawStars(
      createSkyfieldPen(recording.context),
      scene,
      createSkyfieldStyle({ mapBoundary: true }),
    );

    expect(
      recording.named("fill").map((call) => call.state["fillStyle"]),
    ).toStrictEqual(["#ffffff", "#7dd3fc", "#ff0000"]);
  });

  it("enlarges the dots in the tuning view", () => {
    const recording = installRecordingContext();

    drawStars(
      createSkyfieldPen(recording.context),
      createSkyfieldScene({ stars: [createSkyfieldStar()] }),
      createSkyfieldStyle({ tuning: true }),
    );

    expect(recording.named("arc")[0]?.args[2]).toBeCloseTo(1.54 * 2.4);
  });
});
