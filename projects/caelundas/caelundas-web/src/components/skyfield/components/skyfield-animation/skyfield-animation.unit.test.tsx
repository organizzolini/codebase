import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStyle,
} from "../../../../../testing/browser/skyfield-scene";
import { publishSkyfieldDrawing } from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { computeTuningView } from "../skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";

import { SkyfieldAnimation } from "./skyfield-animation";

describe(SkyfieldAnimation, () => {
  afterEach(() => {
    publishSkyfieldDrawing();
    vi.restoreAllMocks();
  });

  it("applies its class name", () => {
    render(<SkyfieldAnimation className="skyfield-animation" />);

    expect(screen.getByTestId("skyfield-animation").className).toBe(
      "skyfield-animation",
    );
  });

  it("draws the published sky over its background", () => {
    installRecordingContext();
    publishSkyfieldDrawing({
      background: "linear-gradient(#111111, #222222)",
      drift: false,
      frame: createSkyfieldFrame(),
      scene: createSkyfieldScene(),
      style: createSkyfieldStyle(),
    });
    render(<SkyfieldAnimation />);

    const animation = screen.getByTestId("skyfield-animation");

    expect(animation.querySelector("canvas")).not.toBeNull();
    expect(screen.queryByTestId("skyfield-tuning")).toBeNull();
  });

  it("lays the tuning overlay over the sky when the drawing asks", () => {
    const recording = installRecordingContext();

    publishSkyfieldDrawing({
      background: "",
      drift: false,
      frame: computeTuningView(createSkyfieldFrame()),
      scene: createSkyfieldScene(),
      style: createSkyfieldStyle({ tuning: true }),
      tuned: createSkyfieldFrame(),
    });
    render(<SkyfieldAnimation />);

    expect(screen.getByTestId("skyfield-tuning")).toBeDefined();
    expect(recording.named("strokeRect")).not.toHaveLength(0);
  });

  it("draws nothing without a sky", () => {
    render(<SkyfieldAnimation />);

    expect(
      screen.getByTestId("skyfield-animation").querySelector("canvas"),
    ).toBeNull();
  });
});
